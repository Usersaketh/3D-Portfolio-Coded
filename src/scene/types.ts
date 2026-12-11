import * as THREE from 'three';
import type { ObjectBoundsInfo } from '../scene/cameraMath';
import type { FocusTarget } from '../state/workspaceState';

export type InteractiveKind =
  | FocusTarget
  | 'lamp'
  | 'companion'
  | 'cactus'
  | 'note'
  | 'poster'
  | 'photoFrame'
  | 'headphones'
  | 'mug';

export interface InteractiveRegistration {
  id: string;
  kind: InteractiveKind;
  label: string;
  sublabel?: string;
  group: THREE.Group;
  hitProxies: THREE.Object3D[];
  noteId?: string;
  posterId?: string;
  hoverLiftCm?: number;
  hoverZCm?: number;
  getFocusInfo?: () => ObjectBoundsInfo;
}

export interface ScreenProjectionPoint {
  x: number;
  y: number;
  visible: boolean;
}

