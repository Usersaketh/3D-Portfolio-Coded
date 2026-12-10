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
import type { FocusTarget, PersistedPosterLikes } from '../state/workspaceState';
import { PORTFOLIO_DATA } from '../data/portfolio';
import type { ScreenProjectionPoint } from './screenProjection';

export interface HoverPayload {
  id: string;
  kind: InteractiveKind;
  label: string;
  x: number;
  y: number;
}

export type CompanionScreenPos = ScreenProjectionPoint;

export interface SelectObjectMeta {
  noteId?: string;
  posterId?: string;
}

export interface WorkspaceEngineCallbacks {
  onSelectObject: (kind: InteractiveKind, meta?: SelectObjectMeta) => void;
  onHoverChange: (hover: HoverPayload | null) => void;
  onCompanionScreenPos: (pos: CompanionScreenPos) => void;
  onCactusScreenPos: (pos: CompanionScreenPos) => void;
  onBinScreenPos?: (pos: CompanionScreenPos) => void;
  onSceneReady?: () => void;
}

export interface WorkspaceEngineOptions {
  skipIntro?: boolean;
  initialTheme?: 'light' | 'dark';
  initialPosterLikes?: PersistedPosterLikes;
}

export interface ScreenMountElements {
  monitorEl: HTMLDivElement;
  laptopEl: HTMLDivElement;
  tabletEl: HTMLDivElement;
  phoneEl: HTMLDivElement;
}

const _v3A = new THREE.Vector3();
const _v3B = new THREE.Vector3();
const _v3C = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _ndc = new THREE.Vector2();
const _deskPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

const _tmpBgColor = new THREE.Color();
const _lightBg = new THREE.Color(0xf2ece2);
const _darkBg = new THREE.Color(0x10151e);
const _lightWall = new THREE.Color(0xf1ece2);
const _darkWall = new THREE.Color(0x131a26);
const _lightFloor = new THREE.Color(0xc5b299);
const _darkFloor = new THREE.Color(0x6a4b35);
const _baseboardLight = new THREE.Color(0xd9cfbe);
const _baseboardDark = new THREE.Color(0x3b475c);
const _baseboardCapLight = new THREE.Color(0xe7dfd1);
const _baseboardCapDark = new THREE.Color(0x4b5972);
const _hemiSkyLight = new THREE.Color(0xfffbf4);
const _hemiSkyDark = new THREE.Color(0x3b4252);
const _hemiGroundLight = new THREE.Color(0xded5c5);
const _hemiGroundDark = new THREE.Color(0x2d241e);
const _keyLightCol = new THREE.Color(0xfff6e8);
const _keyDarkCol = new THREE.Color(0x687285);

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
  private focusedNoteId: string | null = null;
  private focusedPosterId: string | null = null;
  private posterLikeCounts = new Map<string, number>();
  private isLampOn = true;
  private themeMix = 1; // 1 = Light room, 0 = Dark room + spotlight focus
  private targetThemeMix = 1;
  private binPullMix = 0; // 0 = under desk, 1 = slid out to show bottom interior

  private baseGroupY = new Map<THREE.Group, number>();
  private baseGroupZ = new Map<THREE.Group, number>();
  private hoverLiftMix = new Map<string, number>();

  private introStarted = false;
  private introCompleted = false;

  private activeCameraGoal: CameraPose | null = null;
  private userInterruptedTransition = false;
  private hoveredId: string | null = null;
  private lastHoverCheck = 0;

  private waveProgress = -1;
  private cactusBounceProgress = -1;
  private coffeeFill = 1.0;
  private coffeeTargetFill = 1.0;
  private coffeeRefillDelay = 0;
  private mugSipProgress = -1;
  private mugSipDrained = false;
  private pointerDownPos = { x: 0, y: 0 };

  private trackCompanionBubble = false;
  private trackCactusBubble = false;
  private lastCompanionPos: CompanionScreenPos = { x: -1, y: -1, visible: false };
  private lastCactusPos: CompanionScreenPos = { x: -1, y: -1, visible: false };
  private lastBinPos: CompanionScreenPos = { x: -1, y: -1, visible: false };

  private cssDirty = true;
  private lastCssCamElements = new Float32Array(16);
  private lastCssProjElements = new Float32Array(16);
  private lastCssVisMask = -1;
  private lastCssWidth = 0;
  private lastCssHeight = 0;

  private frameId = 0;
  private calendarTimerId = 0;
  private renderBusy = false;
  private renderDirty = false;
  private lastTime = performance.now();
  private paused = false;
  private sceneReadyNotified = false;
  private disposed = false;

  constructor(
    webglContainer: HTMLElement,
    cssContainer: HTMLElement,
    screenEls: ScreenMountElements,
    callbacks: WorkspaceEngineCallbacks,
    options?: WorkspaceEngineOptions,
  ) {
    this.container = webglContainer;
    this.cssContainer = cssContainer;
    this.screenEls = screenEls;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();
    const startsDark = options?.initialTheme === 'dark';
    this.isLampOn = !startsDark;
    this.themeMix = startsDark ? 0 : 1;
    this.targetThemeMix = this.themeMix;

    const width = Math.max(1, webglContainer.clientWidth || window.innerWidth);
    const height = Math.max(1, webglContainer.clientHeight || window.innerHeight);
    const aspect = width / height;

    this.scene = new THREE.Scene();
    this.scene.background = null;
    this.scene.fog = new THREE.Fog(
      startsDark ? _darkBg.getHex() : _lightBg.getHex(),
      260,
      560,
    );

    this.camera = new THREE.PerspectiveCamera(45, aspect, 1, 700);
    const initialPose = computeOverviewPose(aspect);
    if (options?.skipIntro) {
      this.camera.position.set(
        initialPose.position.x,
        initialPose.position.y,
        initialPose.position.z,
      );
    } else {
      // Slightly elevated/pulled-back starting pose so the desk glides gently into frame during fade-in
      this.camera.position.set(
        initialPose.position.x,
        initialPose.position.y + 7,
        initialPose.position.z + 18,
      );
    }

    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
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

    this.hemiLight = new THREE.HemisphereLight(0xfffbf4, 0xdcd3c4, 1.05);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff5e4, 1.0);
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

    this.rimLight = new THREE.DirectionalLight(0xc8dcff, 0.42);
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
      {
        initialPosterLikes: options?.initialPosterLikes,
        onTextureLoaded: () => this.requestRender(),
      },
    );
    this.scene.add(this.accessories.group);
    this.scene.add(this.accessories.lampSpotLight);
    this.scene.add(this.accessories.lampSpotLight.target);
    this.scene.add(this.accessories.lampBounceLight);

    PORTFOLIO_DATA.wallPosters.forEach((p) => {
      const count = options?.initialPosterLikes?.likes[p.id] ?? p.defaultLikes;
      this.posterLikeCounts.set(p.id, count);
    });

    this.interactives = [
      ...this.envMaterials.interactives,
      ...this.devices.interactives,
      ...this.accessories.interactives,
    ];
    this.interactives.forEach((item) => {
      this.baseGroupY.set(item.group, item.group.position.y);
      this.baseGroupZ.set(item.group, item.group.position.z);
      this.hoverLiftMix.set(item.id, 0);
      item.hitProxies.forEach((proxy) => {
        this.hitProxyToInteractive.set(proxy, item);
      });
    });

    // Entire workspace starts visible at full scale (no staggered object pop-up)
    if (options?.skipIntro) {
      this.introStarted = true;
      this.introCompleted = true;
    }

    // Attach 2x HiDPI CSS3DObject screens directly onto their 3D anchors
    this.monitorCssObj = new CSS3DObject(screenEls.monitorEl);
    this.monitorCssObj.scale.setScalar(0.034); // 1800px * 0.034 = 61.2 cm
    this.devices.monitorScreenAnchor.add(this.monitorCssObj);

    this.laptopCssObj = new CSS3DObject(screenEls.laptopEl);
    this.laptopCssObj.scale.setScalar(0.025); // 1272px * 0.025 = 31.8 cm
    this.devices.laptopScreenAnchor.add(this.laptopCssObj);

    this.tabletCssObj = new CSS3DObject(screenEls.tabletEl);
    this.tabletCssObj.scale.setScalar(0.0185); // 1280px * 0.0185 = 23.68 cm
    this.devices.tabletScreenAnchor.add(this.tabletCssObj);

    this.phoneCssObj = new CSS3DObject(screenEls.phoneEl);
    this.phoneCssObj.scale.setScalar(0.0126); // 560px * 0.0126 = 7.056 cm
    this.devices.phoneScreenAnchor.add(this.phoneCssObj);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(
      initialPose.target.x,
      initialPose.target.y,
      initialPose.target.z,
    );
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.065;
    this.controls.enablePan = false;
    this.controls.enableZoom = false;
    this.controls.minPolarAngle = 0.85;
    this.controls.maxPolarAngle = 1.36;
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

    this.calendarTimerId = window.setInterval(() => {
      if (this.disposed) return;
      this.accessories.refreshCalendarDate(new Date());
      this.requestRender();
    }, 60_000);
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

  private getAllowedInteractiveProxies(): THREE.Object3D[] {
    if (this.focusedTarget === 'board') {
      return this.interactives
        .filter((i) => i.kind === 'note')
        .flatMap((i) => i.hitProxies);
    }
    if (this.focusedTarget === 'poster') {
      return this.interactives
        .filter((i) => i.kind === 'poster' && Boolean(i.posterId))
        .flatMap((i) => i.hitProxies);
    }
    if (this.focusedTarget === 'overview') {
      return this.interactives
        .filter((i) => i.kind !== 'note' && !(i.kind === 'poster' && i.posterId))
        .flatMap((i) => i.hitProxies);
    }
    return [];
  }

  private raycastInteractives(): InteractiveRegistration | null {
    if (!this.introStarted) return null;
    const proxies = this.getAllowedInteractiveProxies();
    if (proxies.length === 0) return null;
    this.raycaster.setFromCamera(_ndc, this.camera);
    const hits = this.raycaster.intersectObjects(proxies, false);
    if (hits.length === 0) return null;
    return this.hitProxyToInteractive.get(hits[0].object) ?? null;
  }

  private resolveHoverLabel(item: InteractiveRegistration): string {
    if (item.kind === 'poster' && item.posterId) {
      const poster = PORTFOLIO_DATA.wallPosters.find((p) => p.id === item.posterId);
      const count = this.posterLikeCounts.get(item.posterId) ?? poster?.defaultLikes ?? 0;
      if (poster) {
        return `Poster — ${poster.title} · ♥ ${count}`;
      }
    }
    return item.label;
  }

  private handlePointerDown = (e: PointerEvent) => {
    if (this.paused) return;
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  private handlePointerUp = (e: PointerEvent) => {
    if (this.paused) return;
    const dist = Math.hypot(
      e.clientX - this.pointerDownPos.x,
      e.clientY - this.pointerDownPos.y,
    );
    if (dist > 6) return;

    this.updateNdcFromClient(e.clientX, e.clientY);
    const hit = this.raycastInteractives();
    if (!hit) return;

    const isSubInteractive =
      this.focusedTarget === 'overview' ||
      (this.focusedTarget === 'board' && hit.kind === 'note') ||
      (this.focusedTarget === 'poster' && hit.kind === 'poster' && Boolean(hit.posterId));

    if (!isSubInteractive) return;

    this.hoveredId = null;
    this.callbacks.onHoverChange(null);
    this.callbacks.onSelectObject(hit.kind, {
      noteId: hit.noteId,
      posterId: hit.posterId,
    });
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (this.paused) return;
    const now = performance.now();
    if (now - this.lastHoverCheck < 24) return;
    this.lastHoverCheck = now;

    const interactiveFocus =
      this.focusedTarget === 'overview' ||
      this.focusedTarget === 'board' ||
      this.focusedTarget === 'poster';

    if (!interactiveFocus) {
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

    const showHover =
      hit &&
      (this.focusedTarget !== 'board' ||
        (hit.kind === 'note' && hit.noteId !== this.focusedNoteId));

    if (showHover && hit) {
      this.renderer.domElement.style.cursor = 'pointer';
      if (this.hoveredId !== hit.id) {
        this.hoveredId = hit.id;
        this.requestRender();
      }
      const label =
        this.focusedTarget === 'poster' && hit.posterId === this.focusedPosterId
          ? `Click to Like Poster · ♥ ${this.posterLikeCounts.get(hit.posterId) ?? 0}`
          : this.resolveHoverLabel(hit);
      this.callbacks.onHoverChange({
        id: hit.id,
        kind: hit.kind,
        label,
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
    if (this.paused) return;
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
    this.cssDirty = true;
    this.focusTarget(this.focusedTarget, this.focusedNoteId, this.focusedPosterId);
  };

  public focusTarget(
    target: FocusTarget,
    noteId?: string | null,
    posterId?: string | null,
  ) {
    this.focusedTarget = target;
    this.focusedNoteId = target === 'board' ? (noteId ?? null) : null;
    this.focusedPosterId = target === 'poster' ? (posterId ?? null) : null;
    this.userInterruptedTransition = false;
    this.hoveredId = null;
    this.callbacks.onHoverChange(null);
    this.renderer.domElement.style.cursor =
      target === 'overview' ? 'grab' : 'default';
    this.updateScreenInteractivity();

    const aspect = this.camera.aspect;
    if (target === 'overview') {
      this.controls.enabled = true;
      this.activeCameraGoal = computeOverviewPose(aspect);
      this.controls.minAzimuthAngle = -Math.PI / 5.5;
      this.controls.maxAzimuthAngle = Math.PI / 5.5;
      this.controls.minPolarAngle = 0.85;
      this.controls.maxPolarAngle = 1.36;
    } else {
      // Lock camera framing while inspecting an interactive object
      this.controls.enabled = false;
      this.controls.minAzimuthAngle = -Infinity;
      this.controls.maxAzimuthAngle = Infinity;
      this.controls.minPolarAngle = 0.05;
      this.controls.maxPolarAngle = Math.PI - 0.05;
      const reg =
        target === 'board' && this.focusedNoteId
          ? this.interactives.find((i) => i.id === `note-${this.focusedNoteId}`) ??
            this.interactives.find((i) => i.kind === target)
          : target === 'poster'
            ? this.focusedPosterId
              ? this.interactives.find((i) => i.id === `poster-${this.focusedPosterId}`) ??
                this.interactives.find((i) => i.kind === 'poster' && !i.posterId)
              : this.interactives.find((i) => i.kind === 'poster' && !i.posterId)
            : this.interactives.find((i) => i.kind === target);
      if (reg?.getFocusInfo) {
        const info = reg.getFocusInfo();
        this.activeCameraGoal = computeObjectFocusPose(
          info,
          this.camera.fov,
          aspect,
        );
      }
    }
    this.syncThemeValues();
    this.requestRender();
  }

  public resetCamera() {
    this.focusedTarget = 'overview';
    this.focusedNoteId = null;
    this.focusedPosterId = null;
    this.controls.enabled = true;
    this.userInterruptedTransition = false;
    this.activeCameraGoal = computeOverviewPose(this.camera.aspect);
    this.controls.minAzimuthAngle = -Math.PI / 5.5;
    this.controls.maxAzimuthAngle = Math.PI / 5.5;
    this.controls.minPolarAngle = 0.85;
    this.controls.maxPolarAngle = 1.36;
    this.updateScreenInteractivity();
    this.syncThemeValues();
    this.requestRender();
  }

  private updateScreenInteractivity() {
    const isScreenFocus =
      this.focusedTarget === 'monitor' ||
      this.focusedTarget === 'laptop' ||
      this.focusedTarget === 'tablet' ||
      this.focusedTarget === 'phone';
    this.container.style.pointerEvents = isScreenFocus ? 'none' : 'auto';
    this.renderer.domElement.style.pointerEvents = isScreenFocus ? 'none' : 'auto';

    this.screenEls.monitorEl.style.pointerEvents =
      this.focusedTarget === 'monitor' ? 'auto' : 'none';
    this.screenEls.laptopEl.style.pointerEvents =
      this.focusedTarget === 'laptop' ? 'auto' : 'none';
    this.screenEls.tabletEl.style.pointerEvents =
      this.focusedTarget === 'tablet' ? 'auto' : 'none';
    this.screenEls.phoneEl.style.pointerEvents =
      this.focusedTarget === 'phone' ? 'auto' : 'none';
  }

  public startIntroReveal() {
    if (this.introStarted) return;
    this.introStarted = true;
    this.introCompleted = true;
    this.userInterruptedTransition = false;
    this.activeCameraGoal = computeOverviewPose(this.camera.aspect);
    this.lastTime = performance.now();
    this.requestRender();
  }

  public easeOverviewEntry() {
    if (this.disposed || this.focusedTarget !== 'overview') return;
    const goal = computeOverviewPose(this.camera.aspect);
    this.camera.position.set(
      goal.position.x,
      goal.position.y + 4.5,
      goal.position.z + 11,
    );
    this.controls.target.set(goal.target.x, goal.target.y, goal.target.z);
    this.userInterruptedTransition = false;
    this.activeCameraGoal = goal;
    this.cssDirty = true;
    this.lastTime = performance.now();
    this.requestRender();
  }

  public setBubbleTracking(companion: boolean, cactus: boolean) {
    const changed =
      this.trackCompanionBubble !== companion || this.trackCactusBubble !== cactus;
    this.trackCompanionBubble = companion;
    this.trackCactusBubble = cactus;
    if (changed && !this.paused && (companion || cactus)) {
      this.requestRender();
    }
  }

  public setPaused(paused: boolean) {
    if (this.disposed || this.paused === paused) return;
    this.paused = paused;
    if (paused) {
      cancelAnimationFrame(this.frameId);
      clearTimeout(this.frameId);
      this.renderBusy = false;
      this.renderDirty = false;
      this.controls.enabled = false;
      this.hoveredId = null;
      this.callbacks.onHoverChange(null);
      this.renderer.domElement.style.cursor = 'default';
    } else {
      const width = Math.max(1, this.container.clientWidth || window.innerWidth);
      const height = Math.max(1, this.container.clientHeight || window.innerHeight);
      const nextAspect = width / height;
      if (Math.abs(this.camera.aspect - nextAspect) > 0.001) {
        this.camera.aspect = nextAspect;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
        this.cssRenderer.setSize(width, height);
        this.cssDirty = true;
      }
      this.controls.enabled = this.focusedTarget === 'overview';
      this.updateScreenInteractivity();
      this.renderer.domElement.style.cursor =
        this.focusedTarget === 'overview' ? 'grab' : 'default';
      this.lastTime = performance.now();
      this.requestRender();
    }
  }

  public setLampOn(on: boolean) {
    if (this.isLampOn === on && this.targetThemeMix === (on ? 1 : 0)) return;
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

  public updatePosterVisual(posterId: string, likes: number, liked: boolean) {
    this.posterLikeCounts.set(posterId, likes);
    this.accessories.updatePosterLikeVisual(posterId, likes, liked);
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

  public triggerCactusBounce() {
    this.cactusBounceProgress = 0;
    this.requestRender();
  }

  public triggerCoffeeSip() {
    if (this.mugSipProgress >= 0 || this.coffeeTargetFill <= 0.02) {
      return;
    }
    this.mugSipProgress = 0;
    this.mugSipDrained = false;
    this.requestRender();
  }

  private updateCompanionScreenProjection() {
    if (!this.trackCompanionBubble || this.focusedTarget !== 'overview') return;
    this.accessories.companionAnchor.updateWorldMatrix(true, false);
    this.accessories.companionAnchor.getWorldPosition(_v3A);
    _v3A.project(this.camera);
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const x = Math.round(((_v3A.x + 1) / 2) * w);
    const y = Math.round(((-_v3A.y + 1) / 2) * h);
    const visible = _v3A.z > -1 && _v3A.z < 1;
    if (
      x !== this.lastCompanionPos.x ||
      y !== this.lastCompanionPos.y ||
      visible !== this.lastCompanionPos.visible
    ) {
      this.lastCompanionPos = { x, y, visible };
      this.callbacks.onCompanionScreenPos(this.lastCompanionPos);
    }
  }

  private updateCactusScreenProjection() {
    if (!this.trackCactusBubble || this.focusedTarget !== 'overview') return;
    this.accessories.cactusAnchor.updateWorldMatrix(true, false);
    this.accessories.cactusAnchor.getWorldPosition(_v3A);
    _v3A.project(this.camera);
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const x = Math.round(((_v3A.x + 1) / 2) * w);
    const y = Math.round(((-_v3A.y + 1) / 2) * h);
    const visible = _v3A.z > -1 && _v3A.z < 1;
    if (
      x !== this.lastCactusPos.x ||
      y !== this.lastCactusPos.y ||
      visible !== this.lastCactusPos.visible
    ) {
      this.lastCactusPos = { x, y, visible };
      this.callbacks.onCactusScreenPos(this.lastCactusPos);
    }
  }

  private updateBinScreenProjection() {
    if (this.focusedTarget !== 'bin' && this.binPullMix <= 0.01) {
      if (this.lastBinPos.visible) {
        this.lastBinPos = { x: this.lastBinPos.x, y: this.lastBinPos.y, visible: false };
        this.callbacks.onBinScreenPos?.(this.lastBinPos);
      }
      return;
    }

    const binGroup = this.envMaterials.binGroup;
    binGroup.updateWorldMatrix(true, false);

    // Project bin mid-center, front upper rim, and front base pan to find visual bottom edge
    _v3A.set(0, 14, 0).applyMatrix4(binGroup.matrixWorld).project(this.camera);
    _v3B.set(0, 27.8, 11.2).applyMatrix4(binGroup.matrixWorld).project(this.camera);
    _v3C.set(0, 0, 9.2).applyMatrix4(binGroup.matrixWorld).project(this.camera);

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const x = Math.round(((_v3A.x + 1) / 2) * w);
    const rimY = ((-_v3B.y + 1) / 2) * h;
    const baseY = ((-_v3C.y + 1) / 2) * h;
    const y = Math.round(Math.max(rimY, baseY));
    const visible =
      this.focusedTarget === 'bin' &&
      _v3A.z > -1 &&
      _v3A.z < 1 &&
      x >= -120 &&
      x <= w + 120;

    if (
      Math.abs(x - this.lastBinPos.x) >= 1 ||
      Math.abs(y - this.lastBinPos.y) >= 1 ||
      visible !== this.lastBinPos.visible
    ) {
      this.lastBinPos = { x, y, visible };
      this.callbacks.onBinScreenPos?.(this.lastBinPos);
    }
  }

  private shouldRenderCss3d(): boolean {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const visMask =
      (this.monitorCssObj.visible ? 1 : 0) |
      (this.laptopCssObj.visible ? 2 : 0) |
      (this.tabletCssObj.visible ? 4 : 0) |
      (this.phoneCssObj.visible ? 8 : 0);

    let changed =
      this.cssDirty ||
      w !== this.lastCssWidth ||
      h !== this.lastCssHeight ||
      visMask !== this.lastCssVisMask;

    const camEls = this.camera.matrixWorldInverse.elements;
    const projEls = this.camera.projectionMatrix.elements;
    if (!changed) {
      for (let i = 0; i < 16; i++) {
        if (
          Math.abs(camEls[i] - this.lastCssCamElements[i]) > 1e-5 ||
          Math.abs(projEls[i] - this.lastCssProjElements[i]) > 1e-5
        ) {
          changed = true;
          break;
        }
      }
    }

    if (changed) {
      this.cssDirty = false;
      this.lastCssWidth = w;
      this.lastCssHeight = h;
      this.lastCssVisMask = visMask;
      this.lastCssCamElements.set(camEls);
      this.lastCssProjElements.set(projEls);
    }
    return changed;
  }

  private updateCss3dBackfaceVisibility() {
    const checkObj = (anchor: THREE.Object3D, cssObj: CSS3DObject, groupVisible: boolean) => {
      if (!groupVisible) {
        cssObj.visible = false;
        return;
      }
      anchor.getWorldPosition(_v3A);
      anchor.getWorldQuaternion(_quat);
      _v3B.set(0, 0, 1).applyQuaternion(_quat);
      _v3A.subVectors(this.camera.position, _v3A).normalize();
      cssObj.visible = _v3A.dot(_v3B) > 0.04;
    };
    checkObj(this.devices.monitorScreenAnchor, this.monitorCssObj, this.devices.monitorGroup.visible);
    checkObj(this.devices.laptopScreenAnchor, this.laptopCssObj, this.devices.laptopGroup.visible);
    checkObj(this.devices.tabletScreenAnchor, this.tabletCssObj, this.devices.tabletGroup.visible);
    checkObj(this.devices.phoneScreenAnchor, this.phoneCssObj, this.devices.phoneGroup.visible);
  }

  private applyThemeMix(dt: number): boolean {
    if (Math.abs(this.themeMix - this.targetThemeMix) < 0.002) {
      this.themeMix = this.targetThemeMix;
      this.syncThemeValues();
      return false;
    }
    const lambda = this.isSoftwareGl ? 9.5 : 5.2;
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
    // t = 1: Light Mode (Warm neutral studio daylight)
    // t = 0: Dark Mode (Deep midnight slate wall vs warm smoked oak floor + desk lamp focus)
    const t = this.themeMix;

    _tmpBgColor.lerpColors(_darkBg, _lightBg, t);
    this.cssContainer.style.backgroundColor = `#${_tmpBgColor.getHexString()}`;
    if (this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.color.copy(_tmpBgColor);
    }

    this.scene.environmentIntensity = THREE.MathUtils.lerp(0.28, 0.94, t);

    this.envMaterials.wallMaterial.color.lerpColors(_darkWall, _lightWall, t);
    this.envMaterials.floorMaterial.color.lerpColors(_darkFloor, _lightFloor, t);
    this.envMaterials.baseboardMaterial.color.lerpColors(_baseboardDark, _baseboardLight, t);
    this.envMaterials.baseboardCapMaterial.color.lerpColors(_baseboardCapDark, _baseboardCapLight, t);

    this.hemiLight.color.lerpColors(_hemiSkyDark, _hemiSkyLight, t);
    this.hemiLight.groundColor.lerpColors(_hemiGroundDark, _hemiGroundLight, t);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.34, 1.05, t);

    this.keyLight.color.lerpColors(_keyDarkCol, _keyLightCol, t);
    this.keyLight.intensity = THREE.MathUtils.lerp(0.18, 1.02, t);

    this.rimLight.intensity = THREE.MathUtils.lerp(0.26, 0.42, t);

    // Desk Lamp is completely OFF in Light Mode (t=1) and warmly illuminating in Dark Mode (t=0)
    const spotIntensity = THREE.MathUtils.lerp(4800, 0, t);
    const bounceIntensity = THREE.MathUtils.lerp(820, 0, t);
    const beamOpacity = THREE.MathUtils.lerp(0.11, 0, t);
    this.accessories.lampSpotLight.intensity = spotIntensity;
    this.accessories.lampSpotLight.visible = spotIntensity > 0.5;
    this.accessories.lampBounceLight.intensity = bounceIntensity;
    this.accessories.lampBounceLight.visible = bounceIntensity > 0.5;
    this.accessories.lampBulbMat.emissiveIntensity = THREE.MathUtils.lerp(3.4, 0, t);
    this.accessories.lampBeamMat.opacity = beamOpacity;
    this.accessories.lampLightConeMesh.visible = beamOpacity > 0.002;
    this.accessories.lampSwitchCap.position.y = THREE.MathUtils.lerp(2.08, 2.2, t);

    // Subtle warm monitor rear bias halo & compact keyboard plate glow
    this.devices.monBiasGlowMat.emissiveIntensity = THREE.MathUtils.lerp(1.25, 0.25, t);
    this.devices.monBiasLight.intensity = THREE.MathUtils.lerp(180, 28, t);
    this.devices.kbUnderGlowMat.emissiveIntensity = THREE.MathUtils.lerp(0.85, 0.16, t);

    // Violet-to-amber front intake gradient glow on PC tower
    const cpuGlow = THREE.MathUtils.lerp(1.9, 1.35, t);
    this.devices.pcAccentMaterials.forEach((mat) => {
      mat.emissiveIntensity = cpuGlow;
    });
    this.devices.pcChamberLight.intensity = THREE.MathUtils.lerp(85, 34, t);

    // Subtle warm miniature under-shelf spotlights (present in light mode, warmer accent in dark)
    const shelfSpotFactor = THREE.MathUtils.lerp(1.45, 0.9, t);
    this.accessories.shelfSpotLights.forEach((spot, idx) => {
      const base = idx === 0 ? 290 : idx === 3 ? 185 : 220;
      spot.intensity = base * shelfSpotFactor;
    });
    const puckEmissive = THREE.MathUtils.lerp(2.4, 1.6, t);
    this.accessories.shelfPuckLedMats.forEach((mat) => {
      mat.emissiveIntensity = puckEmissive;
    });
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
    gl.flush();
    const deadline = performance.now() + 120;
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      if (!sync || performance.now() >= deadline) {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 16);
        return;
      }
      const waitStatus = gl.clientWaitSync
        ? gl.clientWaitSync(sync, gl.SYNC_FLUSH_COMMANDS_BIT, 0)
        : gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (
        waitStatus === gl.TIMEOUT_EXPIRED ||
        waitStatus === gl.UNSIGNALED
      ) {
        this.frameId = window.setTimeout(poll, 6);
      } else {
        gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 16);
      }
    };
    this.frameId = window.setTimeout(poll, 6);
  }

  public requestRender() {
    if (this.disposed || this.paused) return;
    if (this.renderBusy) {
      this.renderDirty = true;
      return;
    }
    this.renderBusy = true;

    this.frameId = requestAnimationFrame((now) => {
      if (this.disposed || this.paused) {
        this.renderBusy = false;
        return;
      }
      this.renderDirty = false;
      const rawDt = Math.max(0.001, (now - this.lastTime) / 1000);
      const dt = Math.min(0.036, rawDt);
      const animDt = this.isSoftwareGl ? Math.min(0.15, rawDt) : dt;
      const camLambda = this.isSoftwareGl ? 15.0 : 5.6;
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

      const targetBinMix = this.focusedTarget === 'bin' ? 1 : 0;
      if (Math.abs(this.binPullMix - targetBinMix) > 0.002) {
        this.binPullMix = THREE.MathUtils.damp(
          this.binPullMix,
          targetBinMix,
          this.isSoftwareGl ? 7.5 : 5.6,
          animDt,
        );
        needsNextFrame = true;
      } else {
        this.binPullMix = targetBinMix;
      }
      this.envMaterials.binGroup.position.x = THREE.MathUtils.lerp(15, 12, this.binPullMix);
      this.envMaterials.binGroup.position.z = THREE.MathUtils.lerp(6, 58, this.binPullMix);

      // Smoothly lift & tilt mug for a sip, draining black coffee at apex & auto-refilling when empty
      if (this.mugSipProgress >= 0) {
        this.mugSipProgress += animDt;
        const sipDuration = 1.55;
        const p = Math.min(1, this.mugSipProgress / sipDuration);
        if (p >= 0.44 && !this.mugSipDrained) {
          this.mugSipDrained = true;
          const nextLevel = Math.max(0, Number((this.coffeeTargetFill - 0.25).toFixed(2)));
          this.coffeeTargetFill = nextLevel <= 0.05 ? 0 : nextLevel;
          this.coffeeRefillDelay = this.coffeeTargetFill === 0 ? 0.65 : 0;
        }
        if (p >= 1) {
          this.mugSipProgress = -1;
          this.accessories.setCoffeeMugPose(0, 0, 0);
        } else {
          const s = Math.sin(p * Math.PI);
          const smoothEnv = s * s * (3 - 2 * s);
          const liftY = smoothEnv * 10.2;
          const tiltX = smoothEnv * 0.34;
          const tiltZ = smoothEnv * 0.14;
          this.accessories.setCoffeeMugPose(liftY, tiltX, tiltZ);
          needsNextFrame = true;
        }
      }

      if (Math.abs(this.coffeeFill - this.coffeeTargetFill) > 0.004) {
        this.coffeeFill = THREE.MathUtils.damp(
          this.coffeeFill,
          this.coffeeTargetFill,
          this.isSoftwareGl ? 8.0 : 6.0,
          animDt,
        );
        this.accessories.setCoffeeFillLevel(this.coffeeFill);
        needsNextFrame = true;
      } else if (this.coffeeTargetFill === 0) {
        this.coffeeFill = 0;
        this.accessories.setCoffeeFillLevel(0);
        this.coffeeRefillDelay -= animDt;
        if (this.coffeeRefillDelay <= 0) {
          this.coffeeTargetFill = 1.0;
        }
        needsNextFrame = true;
      }

      if (this.applyThemeMix(animDt)) {
        needsNextFrame = true;
      }

      if (this.waveProgress >= 0) {
        this.waveProgress += animDt;
        const duration = 1.75;
        if (this.waveProgress >= duration) {
          this.waveProgress = -1;
          this.accessories.setCompanionGreetingPhase(null);
        } else {
          this.accessories.setCompanionGreetingPhase(this.waveProgress / duration);
          needsNextFrame = true;
        }
      }

      if (this.cactusBounceProgress >= 0) {
        this.cactusBounceProgress += animDt;
        const duration = 1.05;
        if (this.cactusBounceProgress >= duration) {
          this.cactusBounceProgress = -1;
          this.accessories.cactusBodyGroup.scale.set(1, 1, 1);
          this.accessories.cactusBodyGroup.rotation.z = 0;
        } else {
          const p = this.cactusBounceProgress / duration;
          const decay = Math.exp(-3.4 * p);
          const squash = Math.sin(p * Math.PI * 3) * 0.13 * decay;
          this.accessories.cactusBodyGroup.scale.set(1 - squash * 0.5, 1 + squash, 1 - squash * 0.5);
          this.accessories.cactusBodyGroup.rotation.z = Math.sin(p * Math.PI * 4) * 0.08 * decay;
          needsNextFrame = true;
        }
      }

      this.interactives.forEach((item) => {
        const hovered = this.introCompleted && this.hoveredId === item.id;
        if (item.kind === 'note' || (item.kind === 'poster' && Boolean(item.posterId))) {
          const targetScale = hovered ? (item.kind === 'poster' ? 1.02 : 1.035) : 1.0;
          const curScale = item.group.scale.x;
          if (Math.abs(curScale - targetScale) > 0.002) {
            const next = THREE.MathUtils.damp(curScale, targetScale, 10, animDt);
            item.group.scale.setScalar(next);
            needsNextFrame = true;
          }
        }

        // Subtle tactile hover lift (+Y or +Z for wall posters)
        const baseY = this.baseGroupY.get(item.group) ?? item.group.position.y;
        const baseZ = this.baseGroupZ.get(item.group) ?? item.group.position.z;
        const curLift = this.hoverLiftMix.get(item.id) ?? 0;
        const targetLift = hovered ? 1 : 0;
        if (Math.abs(curLift - targetLift) > 0.003) {
          const nextLift = THREE.MathUtils.damp(
            curLift,
            targetLift,
            this.isSoftwareGl ? 13 : 11,
            animDt,
          );
          this.hoverLiftMix.set(item.id, nextLift);
          item.group.position.y = baseY + nextLift * (item.hoverLiftCm ?? 0.55);
          if (item.hoverZCm) {
            item.group.position.z = baseZ + nextLift * item.hoverZCm;
          }
          needsNextFrame = true;
        } else {
          this.hoverLiftMix.set(item.id, targetLift);
          item.group.position.y = baseY + targetLift * (item.hoverLiftCm ?? 0.55);
          if (item.hoverZCm) {
            item.group.position.z = baseZ + targetLift * item.hoverZCm;
          }
        }
      });

      this.updateCss3dBackfaceVisibility();
      this.updateCompanionScreenProjection();
      this.updateCactusScreenProjection();
      this.updateBinScreenProjection();

      this.renderer.render(this.scene, this.camera);
      if (this.shouldRenderCss3d()) {
        this.cssRenderer.render(this.scene, this.camera);
      }

      const done = () => {
        this.renderBusy = false;
        if (!this.sceneReadyNotified) {
          this.sceneReadyNotified = true;
          this.callbacks.onSceneReady?.();
        }
        if (!this.paused && (this.renderDirty || needsNextFrame)) {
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
    clearInterval(this.calendarTimerId);
    this.unbindEvents();
    this.controls.dispose();

    const textures = new Set<THREE.Texture>();
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    const texKeys = [
      'map',
      'alphaMap',
      'aoMap',
      'bumpMap',
      'displacementMap',
      'emissiveMap',
      'envMap',
      'lightMap',
      'metalnessMap',
      'normalMap',
      'roughnessMap',
      'specularMap',
      'clearcoatMap',
      'clearcoatNormalMap',
      'clearcoatRoughnessMap',
      'sheenColorMap',
      'sheenRoughnessMap',
    ] as const;

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
        if (obj.geometry) geometries.add(obj.geometry);
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (!m) return;
          materials.add(m);
          for (const key of texKeys) {
            const val = (m as unknown as Record<string, unknown>)[key];
            if (val instanceof THREE.Texture && val !== this.envRT.texture) {
              textures.add(val);
            }
          }
        });
      }
    });

    textures.forEach((t) => t.dispose());
    materials.forEach((m) => m.dispose());
    geometries.forEach((g) => g.dispose());
    this.scene.environment = null;
    this.scene.clear();
    this.envRT.dispose();

    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
    if (this.cssRenderer.domElement.parentNode === this.cssContainer) {
      this.cssContainer.removeChild(this.cssRenderer.domElement);
    }
  }
}
