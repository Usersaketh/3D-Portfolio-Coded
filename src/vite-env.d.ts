/// <reference types="vite/client" />

declare module 'virtual:workspace-files' {
  export interface WorkspaceDiskEntry {
    name: string;
    path: string;
    url: string;
    type: 'folder' | 'file';
    ext?: string;
    sizeBytes?: number;
    modifiedAt?: string;
    children?: WorkspaceDiskEntry[];
  }

  export const WORKSPACE_DISK_FILES: WorkspaceDiskEntry[];
}
