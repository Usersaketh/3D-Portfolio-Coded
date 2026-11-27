import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CSS3DObject, CSS3DRenderer } from 'three/addons/renderers/CSS3DRenderer.js';
import {
  computeObjectFocusPose,
  computeOverviewPose,
  computePointerZoomStep,
  dampCameraPose,
  getOverviewConstraints,
  type CameraPose,
} from './cameraMath';
import { buildWorkspaceAccessories } from './models/accessories';
import { buildWorkspaceDevices } from './models/devices';
import { buildStudioEnvironment } from './models/environment';
import type { InteractiveKind, InteractiveRegistration } from './types';
import type { FocusTarget } from '../state/workspaceState';

export interface HoverPayload {
  id: string;
  kind: InteractiveKind;
  label: string;
  sublabel?: string;
  x: number;
  y: number;
}

export interface CompanionScreenPos {
  x: number;
  y: number;
  visible: boolean;
}

export interface WorkspaceEngineCallbacks {
  onSelectObject: (kind: InteractiveKind, noteId?: string) => void;
  onHoverChange: (hover: HoverPayload | null) => void;
  onCompanionScreenPos: (pos: CompanionScreenPos) => void;
}

export interface ScreenMountElements {
  monitorEl: HTMLDivElement;
  laptopEl: HTMLDivElement;
  tabletEl: HTMLDivElement;
  phoneEl: HTMLDivElement;
}

const _v3A = new THREE.Vector3();
const _v3B = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _ndc = new THREE.Vector2();
const _deskPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

const _lightBg = new THREE.Color(0xece5d8);
const _darkBg = new THREE.Color(0x0b0e14);
const _lightWall = new THREE.Color(0xece4d6);
const _darkWall = new THREE.Color(0x151922);
const _lightFloor = new THREE.Color(0xd9d1c5);
const _darkFloor = new THREE.Color(0x0e1218);
const _hemiSkyLight = new THREE.Color(0xf8f6f0);
const _hemiSkyDark = new THREE.Color(0x3b4d70);
const _hemiGroundLight = new THREE.Color(0xd2c4ae);
const _hemiGroundDark = new THREE.Color(0x090c12);
const _keyLightCol = new THREE.Color(0xfff4e4);
const _keyDarkCol = new THREE.Color(0x6d8cc2);

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class WorkspaceEngine {
  private container: HTMLElement;
  private cssContainer: HTMLElement;
  private callbacks: WorkspaceEngineCallbacks;
  private isSoftwareGl: boolean;

  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private cssRenderer: CSS3DRenderer;
  private controls: OrbitControls;

  private interactives: InteractiveRegistration[] = [];
  private hitProxyToInteractive = new Map<THREE.Object3D, InteractiveRegistration>();
  private raycaster = new THREE.Raycaster();

  private envRT: THREE.WebGLRenderTarget;
  private hemiLight: THREE.HemisphereLight;
  private keyLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private envMaterials: ReturnType<typeof buildStudioEnvironment>;
  private devices: ReturnType<typeof buildWorkspaceDevices>;
  private accessories: ReturnType<typeof buildWorkspaceAccessories>;

  private monitorCssObj: CSS3DObject;
  private laptopCssObj: CSS3DObject;
  private tabletCssObj: CSS3DObject;
  private phoneCssObj: CSS3DObject;
  private screenEls: ScreenMountElements;

  private focusedTarget: FocusTarget = 'overview';
  private isLampOn = true;
  private themeMix = 1; // 1 = Light room, 0 = Dark room + spotlight focus
  private targetThemeMix = 1;

  private activeCameraGoal: CameraPose | null = null;
  private userInterruptedTransition = false;
  private hoveredId: string | null = null;
  private lastHoverCheck = 0;

  private waveProgress = -1;
  private binBounceProgress = -1;
  private blinkTimer = 0;
  private pointerDownPos = { x: 0, y: 0 };

  private frameId = 0;
  private renderBusy = false;
  private renderDirty = false;
  private lastTime = performance.now();
  private disposed = false;

  constructor(
    webglContainer: HTMLElement,
    cssContainer: HTMLElement,
    screenEls: ScreenMountElements,
    callbacks: WorkspaceEngineCallbacks,
  ) {
    this.container = webglContainer;
    this.cssContainer = cssContainer;
    this.screenEls = screenEls;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = Math.max(1, webglContainer.clientWidth || window.innerWidth);
    const height = Math.max(1, webglContainer.clientHeight || window.innerHeight);
    const aspect = width / height;

    this.scene = new THREE.Scene();
    this.scene.background = _lightBg.clone();
    this.scene.fog = new THREE.Fog(_lightBg.getHex(), 240, 520);

    this.camera = new THREE.PerspectiveCamera(42, aspect, 1, 700);
    const initialPose = computeOverviewPose(aspect);
    this.camera.position.set(
      initialPose.position.x,
      initialPose.position.y,
      initialPose.position.z,
    );

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.96;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    webglContainer.appendChild(this.renderer.domElement);

    this.cssRenderer = new CSS3DRenderer();
    this.cssRenderer.setSize(width, height);
    this.cssRenderer.domElement.style.position = 'absolute';
    this.cssRenderer.domElement.style.inset = '0';
    this.cssRenderer.domElement.style.pointerEvents = 'none';
    this.cssRenderer.domElement.style.overflow = 'hidden';
    cssContainer.appendChild(this.cssRenderer.domElement);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    pmrem.dispose();

    this.hemiLight = new THREE.HemisphereLight(0xf8f6f0, 0xd2c4ae, 0.92);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff4e4, 1.15);
    this.keyLight.position.set(68, 120, 82);
    if (!this.isSoftwareGl) {
      this.keyLight.castShadow = true;
      this.keyLight.shadow.mapSize.width = 1024;
      this.keyLight.shadow.mapSize.height = 1024;
      this.keyLight.shadow.camera.near = 15;
      this.keyLight.shadow.camera.far = 320;
      this.keyLight.shadow.camera.left = -150;
      this.keyLight.shadow.camera.right = 150;
      this.keyLight.shadow.camera.top = 100;
      this.keyLight.shadow.camera.bottom = -100;
      this.keyLight.shadow.bias = -0.0005;
      this.keyLight.shadow.normalBias = 0.02;
    }
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0xa5c4ff, 0.52);
    this.rimLight.position.set(-75, 60, -70);
    this.scene.add(this.rimLight);

    const maxAnisotropy = this.renderer.capabilities.getMaxAnisotropy();

    this.envMaterials = buildStudioEnvironment(maxAnisotropy);
    this.scene.add(this.envMaterials.group);

    this.devices = buildWorkspaceDevices(maxAnisotropy);
    this.scene.add(this.devices.group);

    this.accessories = buildWorkspaceAccessories(
      maxAnisotropy,
      !this.isSoftwareGl,
    );
    this.scene.add(this.accessories.group);
    this.scene.add(this.accessories.lampSpotLight);
    this.scene.add(this.accessories.lampSpotLight.target);

    this.interactives = [
      ...this.envMaterials.interactives,
      ...this.devices.interactives,
      ...this.accessories.interactives,
    ];
    this.interactives.forEach((item) => {
      item.hitProxies.forEach((proxy) => {
        this.hitProxyToInteractive.set(proxy, item);
      });
    });

    // Attach CSS3DObject screens directly onto their 3D anchors
    this.monitorCssObj = new CSS3DObject(screenEls.monitorEl);
    this.monitorCssObj.scale.setScalar(0.068); // 900px * 0.068 = 61.2 cm
    this.devices.monitorScreenAnchor.add(this.monitorCssObj);

    this.laptopCssObj = new CSS3DObject(screenEls.laptopEl);
    this.laptopCssObj.scale.setScalar(0.05); // 636px * 0.05 = 31.8 cm
    this.devices.laptopScreenAnchor.add(this.laptopCssObj);

    this.tabletCssObj = new CSS3DObject(screenEls.tabletEl);
    this.tabletCssObj.scale.setScalar(0.037); // 640px * 0.037 = 23.68 cm
    this.devices.tabletScreenAnchor.add(this.tabletCssObj);

    this.phoneCssObj = new CSS3DObject(screenEls.phoneEl);
    this.phoneCssObj.scale.setScalar(0.0252); // 280px * 0.0252 = 7.056 cm
    this.devices.phoneScreenAnchor.add(this.phoneCssObj);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(
      initialPose.target.x,
      initialPose.target.y,
      initialPose.target.z,
    );
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.07;
    this.controls.enablePan = false;
    this.controls.enableZoom = false;
    this.controls.minPolarAngle = 0.25;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.16;
    this.controls.minAzimuthAngle = -Math.PI / 5.5;
    this.controls.maxAzimuthAngle = Math.PI / 5.5;
    this.controls.rotateSpeed = 0.62;

    this.controls.addEventListener('start', () => {
      if (this.focusedTarget === 'overview') {
        this.userInterruptedTransition = true;
        this.activeCameraGoal = null;
        this.requestRender();
      }
    });
    this.controls.addEventListener('change', () => {
      this.requestRender();
    });

    this.bindEvents();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.syncThemeValues();
    this.updateScreenInteractivity();
    this.requestRender();
  }

  private bindEvents() {
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.handlePointerDown);
    dom.addEventListener('pointerup', this.handlePointerUp);
    dom.addEventListener('pointermove', this.handlePointerMove);
    dom.addEventListener('pointerleave', this.handlePointerLeave);
    window.addEventListener('wheel', this.handleWheel, { passive: false });
    window.addEventListener('resize', this.handleResize);
  }

  private unbindEvents() {
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.handlePointerDown);
    dom.removeEventListener('pointerup', this.handlePointerUp);
    dom.removeEventListener('pointermove', this.handlePointerMove);
    dom.removeEventListener('pointerleave', this.handlePointerLeave);
    window.removeEventListener('wheel', this.handleWheel);
    window.removeEventListener('resize', this.handleResize);
  }

  private updateNdcFromClient(clientX: number, clientY: number) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    _ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  }

  private raycastInteractives(): InteractiveRegistration | null {
    this.raycaster.setFromCamera(_ndc, this.camera);
    const proxies = Array.from(this.hitProxyToInteractive.keys());
    const hits = this.raycaster.intersectObjects(proxies, false);
    if (hits.length === 0) return null;
    return this.hitProxyToInteractive.get(hits[0].object) ?? null;
  }

  private handlePointerDown = (e: PointerEvent) => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  private handlePointerUp = (e: PointerEvent) => {
    const dist = Math.hypot(
      e.clientX - this.pointerDownPos.x,
      e.clientY - this.pointerDownPos.y,
    );
    if (dist > 6) return;

    this.updateNdcFromClient(e.clientX, e.clientY);
    const hit = this.raycastInteractives();
    if (!hit) return;

    // While focused on an object, keep focus locked (except inspecting sticky notes on board)
    if (this.focusedTarget === 'board') {
      if (hit.kind === 'note') {
        this.callbacks.onSelectObject(hit.kind, hit.noteId);
      }
      return;
    }

    if (this.focusedTarget !== 'overview') {
      return;
    }

    this.callbacks.onSelectObject(hit.kind, hit.noteId);
  };

  private handlePointerMove = (e: PointerEvent) => {
    const now = performance.now();
    if (now - this.lastHoverCheck < 32) return;
    this.lastHoverCheck = now;

    // In locked device view, keep cursor clean & skip overview hover tooltip
    if (this.focusedTarget !== 'overview' && this.focusedTarget !== 'board') {
      this.renderer.domElement.style.cursor = 'default';
      if (this.hoveredId !== null) {
        this.hoveredId = null;
        this.requestRender();
      }
      this.callbacks.onHoverChange(null);
      return;
    }

    this.updateNdcFromClient(e.clientX, e.clientY);
    const hit = this.raycastInteractives();

    if (hit && (this.focusedTarget === 'overview' || hit.kind === 'note')) {
      this.renderer.domElement.style.cursor = 'pointer';
      if (this.hoveredId !== hit.id) {
        this.hoveredId = hit.id;
        this.requestRender();
      }
      this.callbacks.onHoverChange({
        id: hit.id,
        kind: hit.kind,
        label: hit.label,
        sublabel: hit.sublabel,
        x: e.clientX,
        y: e.clientY,
      });
    } else {
      this.renderer.domElement.style.cursor =
        this.focusedTarget === 'overview' ? 'grab' : 'default';
      if (this.hoveredId !== null) {
        this.hoveredId = null;
        this.requestRender();
      }
      this.callbacks.onHoverChange(null);
    }
  };

  private handlePointerLeave = () => {
    this.renderer.domElement.style.cursor = 'default';
    if (this.hoveredId !== null) {
      this.hoveredId = null;
      this.requestRender();
    }
    this.callbacks.onHoverChange(null);
  };

  private handleWheel = (e: WheelEvent) => {
    const targetEl = e.target as HTMLElement | null;
    const scrollParent = targetEl?.closest('.device-scroll');
    if (scrollParent) {
      const canScrollDown =
        scrollParent.scrollTop + scrollParent.clientHeight <
        scrollParent.scrollHeight - 1;
      const canScrollUp = scrollParent.scrollTop > 1;
      if ((e.deltaY > 0 && canScrollDown) || (e.deltaY < 0 && canScrollUp)) {
        return;
      }
    }

    // Lock camera strictly when focused on an object (wheel never drifts/zooms away!)
    if (this.focusedTarget !== 'overview') {
      const rect = this.renderer.domElement.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        e.preventDefault();
      }
      return;
    }

    const rect = this.renderer.domElement.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    ) {
      return;
    }

    e.preventDefault();
    this.updateNdcFromClient(e.clientX, e.clientY);
    this.raycaster.setFromCamera(_ndc, this.camera);

    const proxies = Array.from(this.hitProxyToInteractive.keys());
    const hits = this.raycaster.intersectObjects(proxies, false);
    if (hits.length > 0) {
      _v3A.copy(hits[0].point);
    } else if (!this.raycaster.ray.intersectPlane(_deskPlane, _v3A)) {
      _v3A.set(0, 0, 0);
    }

    const nextPose = computePointerZoomStep({
      cameraPos: {
        x: this.camera.position.x,
        y: this.camera.position.y,
        z: this.camera.position.z,
      },
      targetPos: {
        x: this.controls.target.x,
        y: this.controls.target.y,
        z: this.controls.target.z,
      },
      pointerHitPoint: { x: _v3A.x, y: _v3A.y, z: _v3A.z },
      wheelDeltaY: e.deltaY,
      constraints: getOverviewConstraints(this.camera.aspect),
    });

    this.userInterruptedTransition = false;
    this.activeCameraGoal = nextPose;
    this.requestRender();
  };

  private handleResize = () => {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.cssRenderer.setSize(width, height);
    this.focusTarget(this.focusedTarget);
  };

  public focusTarget(target: FocusTarget) {
    this.focusedTarget = target;
    this.userInterruptedTransition = false;
    this.updateScreenInteractivity();

    const aspect = this.camera.aspect;
    if (target === 'overview') {
      this.controls.enabled = true;
      this.activeCameraGoal = computeOverviewPose(aspect);
      this.controls.minAzimuthAngle = -Math.PI / 5.5;
      this.controls.maxAzimuthAngle = Math.PI / 5.5;
      this.controls.minPolarAngle = 0.25;
      this.controls.maxPolarAngle = Math.PI / 2 - 0.16;
    } else {
      // Lock camera framing while inspecting an interactive object
      this.controls.enabled = false;
      this.controls.minAzimuthAngle = -Infinity;
      this.controls.maxAzimuthAngle = Infinity;
      this.controls.minPolarAngle = 0.05;
      this.controls.maxPolarAngle = Math.PI - 0.05;
      const reg = this.interactives.find((i) => i.kind === target);
      if (reg?.getFocusInfo) {
        const info = reg.getFocusInfo();
        this.activeCameraGoal = computeObjectFocusPose(
          info,
          this.camera.fov,
          aspect,
        );
      }
    }
    this.requestRender();
  }

  public resetCamera() {
    this.focusedTarget = 'overview';
    this.controls.enabled = true;
    this.userInterruptedTransition = false;
    this.activeCameraGoal = computeOverviewPose(this.camera.aspect);
    this.controls.minAzimuthAngle = -Math.PI / 5.5;
    this.controls.maxAzimuthAngle = Math.PI / 5.5;
    this.controls.minPolarAngle = 0.25;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.16;
    this.updateScreenInteractivity();
    this.requestRender();
  }

  private updateScreenInteractivity() {
    this.screenEls.monitorEl.style.pointerEvents =
      this.focusedTarget === 'monitor' ? 'auto' : 'none';
    this.screenEls.laptopEl.style.pointerEvents =
      this.focusedTarget === 'laptop' ? 'auto' : 'none';
    this.screenEls.tabletEl.style.pointerEvents =
      this.focusedTarget === 'tablet' ? 'auto' : 'none';
    this.screenEls.phoneEl.style.pointerEvents =
      this.focusedTarget === 'phone' ? 'auto' : 'none';
  }

  public setLampOn(on: boolean) {
    this.isLampOn = on;
    this.targetThemeMix = on ? 1 : 0;
    this.requestRender();
  }

  public setAudioPlaying(playing: boolean) {
    this.accessories.setHeadphoneAudioVisual(playing);
    this.requestRender();
  }

  public setSelectedNote(noteId: string | null) {
    this.accessories.selectNoteVisual(noteId);
    this.requestRender();
  }

  public setNotebookSpread(spread: 'all' | 'left' | 'right') {
    this.accessories.setNotebookHighlight(spread);
    this.requestRender();
  }

  public triggerCompanionWave() {
    this.waveProgress = 0;
    this.requestRender();
  }

  public triggerBinBounce() {
    this.binBounceProgress = 0;
    this.requestRender();
  }

  private updateCompanionScreenProjection() {
    this.accessories.companionAnchor.updateWorldMatrix(true, false);
    this.accessories.companionAnchor.getWorldPosition(_v3A);
    _v3A.project(this.camera);
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const visible = _v3A.z > -1 && _v3A.z < 1;
    this.callbacks.onCompanionScreenPos({
      x: ((_v3A.x + 1) / 2) * w,
      y: ((-_v3A.y + 1) / 2) * h,
      visible,
    });
  }

  private updateCss3dBackfaceVisibility() {
    const checkObj = (anchor: THREE.Object3D, cssObj: CSS3DObject) => {
      anchor.getWorldPosition(_v3A);
      anchor.getWorldQuaternion(_quat);
      _v3B.set(0, 0, 1).applyQuaternion(_quat);
      _v3A.subVectors(this.camera.position, _v3A).normalize();
      cssObj.visible = _v3A.dot(_v3B) > 0.04;
    };
    checkObj(this.devices.monitorScreenAnchor, this.monitorCssObj);
    checkObj(this.devices.laptopScreenAnchor, this.laptopCssObj);
    checkObj(this.devices.tabletScreenAnchor, this.tabletCssObj);
    checkObj(this.devices.phoneScreenAnchor, this.phoneCssObj);
  }

  private applyThemeMix(dt: number): boolean {
    if (Math.abs(this.themeMix - this.targetThemeMix) < 0.002) {
      this.themeMix = this.targetThemeMix;
      this.syncThemeValues();
      return false;
    }
    const lambda = this.isSoftwareGl ? 36 : 9.5;
    this.themeMix = THREE.MathUtils.damp(
      this.themeMix,
      this.targetThemeMix,
      lambda,
      dt,
    );
    this.syncThemeValues();
    return true;
  }

  private syncThemeValues() {
    // t = 1: Light Mode (Room lighting ON, bright warm room, subtle desk lamp accent)
    // t = 0: Dark Mode (Room lighting OFF/dim, desk lamp spotlight becomes primary warm key)
    const t = this.themeMix;

    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.lerpColors(_darkBg, _lightBg, t);
    }
    if (this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.color.lerpColors(_darkBg, _lightBg, t);
    }

    this.scene.environmentIntensity = THREE.MathUtils.lerp(0.18, 0.9, t);

    this.envMaterials.wallMaterial.color.lerpColors(_darkWall, _lightWall, t);
    this.envMaterials.floorMaterial.color.lerpColors(_darkFloor, _lightFloor, t);

    this.hemiLight.color.lerpColors(_hemiSkyDark, _hemiSkyLight, t);
    this.hemiLight.groundColor.lerpColors(_hemiGroundDark, _hemiGroundLight, t);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.16, 0.92, t);

    this.keyLight.color.lerpColors(_keyDarkCol, _keyLightCol, t);
    this.keyLight.intensity = THREE.MathUtils.lerp(0.08, 1.15, t);

    this.rimLight.intensity = THREE.MathUtils.lerp(0.28, 0.52, t);

    // Desk lamp becomes the hero warm light pool in Dark Mode!
    this.accessories.lampSpotLight.intensity = THREE.MathUtils.lerp(5200, 900, t);
    this.accessories.lampBulbMat.emissiveIntensity = THREE.MathUtils.lerp(3.6, 1.8, t);
    this.accessories.lampSwitchCap.position.y = THREE.MathUtils.lerp(2.16, 2.28, t);

    // Subtle screen & workstation accent glow
    const screenGlow = THREE.MathUtils.lerp(0.75, 0.14, t);
    this.devices.monitorDisplayMat.emissiveIntensity = screenGlow;
    this.devices.laptopDisplayMat.emissiveIntensity = screenGlow;
    this.devices.tabletDisplayMat.emissiveIntensity = screenGlow;
    this.devices.phoneDisplayMat.emissiveIntensity = screenGlow;
    this.devices.pcLedStripMat.emissiveIntensity = THREE.MathUtils.lerp(1.45, 0.75, t);
    this.accessories.companionEyeMat.emissiveIntensity = THREE.MathUtils.lerp(2.1, 1.35, t);
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 16);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  public requestRender() {
    if (this.disposed) return;
    if (this.renderBusy) {
      this.renderDirty = true;
      return;
    }
    this.renderBusy = true;

    this.frameId = requestAnimationFrame((now) => {
      if (this.disposed) return;
      this.renderDirty = false;
      const rawDt = Math.max(0.001, (now - this.lastTime) / 1000);
      const dt = Math.min(this.isSoftwareGl ? 0.25 : 0.08, rawDt);
      const animDt = this.isSoftwareGl ? 0.1 : dt;
      const camLambda = this.isSoftwareGl ? 36 : 11.5;
      this.lastTime = now;

      let needsNextFrame = false;

      if (this.activeCameraGoal && !this.userInterruptedTransition) {
        const res = dampCameraPose(
          {
            position: {
              x: this.camera.position.x,
              y: this.camera.position.y,
              z: this.camera.position.z,
            },
            target: {
              x: this.controls.target.x,
              y: this.controls.target.y,
              z: this.controls.target.z,
            },
          },
          this.activeCameraGoal,
          camLambda,
          animDt,
        );
        this.camera.position.set(
          res.pose.position.x,
          res.pose.position.y,
          res.pose.position.z,
        );
        this.controls.target.set(
          res.pose.target.x,
          res.pose.target.y,
          res.pose.target.z,
        );
        if (res.settled) {
          this.activeCameraGoal = null;
        } else {
          needsNextFrame = true;
        }
      }

      this.controls.update();

      if (this.applyThemeMix(animDt)) {
        needsNextFrame = true;
      }

      if (this.waveProgress >= 0) {
        this.waveProgress += dt;
        const duration = 1.65;
        if (this.waveProgress >= duration) {
          this.waveProgress = -1;
          this.accessories.companionRightArmPivot.rotation.set(0, 0, 0);
          this.accessories.companionHeadPivot.rotation.set(0, 0, 0);
        } else {
          const p = this.waveProgress / duration;
          const env = Math.sin(p * Math.PI);
          this.accessories.companionRightArmPivot.rotation.z =
            env * (2.25 + Math.sin(p * Math.PI * 6) * 0.42);
          this.accessories.companionHeadPivot.rotation.z =
            env * Math.sin(p * Math.PI * 2) * 0.14;
          this.accessories.companionHeadPivot.rotation.y = env * 0.15;
          needsNextFrame = true;
        }
      }

      if (this.binBounceProgress >= 0) {
        this.binBounceProgress += dt;
        const duration = 0.65;
        if (this.binBounceProgress >= duration) {
          this.binBounceProgress = -1;
          this.envMaterials.binPaperGroup.position.y = 0;
          this.envMaterials.binGroup.rotation.z = 0;
        } else {
          const p = this.binBounceProgress / duration;
          this.envMaterials.binPaperGroup.position.y = Math.abs(Math.sin(p * Math.PI * 2)) * 2.8;
          this.envMaterials.binGroup.rotation.z = Math.sin(p * Math.PI * 4) * 0.04;
          needsNextFrame = true;
        }
      }

      this.interactives.forEach((item) => {
        if (item.kind === 'note') {
          const hovered = this.hoveredId === item.id;
          const targetScale = hovered ? 1.06 : 1.0;
          const cur = item.group.scale.x;
          if (Math.abs(cur - targetScale) > 0.002) {
            const next = THREE.MathUtils.damp(cur, targetScale, 12, dt);
            item.group.scale.setScalar(next);
            needsNextFrame = true;
          }
        }
      });

      this.blinkTimer += dt;
      const blinkScale = this.blinkTimer % 4.5 > 4.35 ? 0.15 : 1.0;
      this.accessories.companionEyeLeft.scale.y = blinkScale;
      this.accessories.companionEyeRight.scale.y = blinkScale;

      this.updateCss3dBackfaceVisibility();
      this.updateCompanionScreenProjection();

      this.renderer.render(this.scene, this.camera);
      this.cssRenderer.render(this.scene, this.camera);

      const done = () => {
        this.renderBusy = false;
        if (this.renderDirty || needsNextFrame) {
          this.requestRender();
        }
      };

      if (this.isSoftwareGl) {
        this.afterDraw(done);
      } else {
        done();
      }
    });
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.unbindEvents();
    this.controls.dispose();
    this.envRT.dispose();

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => m?.dispose());
      }
    });

    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
    if (this.cssRenderer.domElement.parentNode === this.cssContainer) {
      this.cssContainer.removeChild(this.cssRenderer.domElement);
    }
  }
}
