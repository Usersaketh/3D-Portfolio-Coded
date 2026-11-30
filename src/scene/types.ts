import * as THREE from 'three';
import type { ObjectBoundsInfo } from '../scene/cameraMath';
import type { FocusTarget } from '../state/workspaceState';

export type InteractiveKind =
  | FocusTarget
  | 'lamp'
  | 'companion'
  | 'cactus'
  | 'note'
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
  hoverLiftCm?: number;
  getFocusInfo?: () => ObjectBoundsInfo;
}
