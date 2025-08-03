import { ReactNode } from 'react';

export interface AppDefinition {
  id: string;
  name: string;
  icon: ReactNode;
  component: React.FC<any>;
  showOnDesktop?: boolean;
  showInStore?: boolean;
}

export interface WindowInstance {
  id: string;
  appId: string;
  title: string;
  icon: ReactNode;
  position: { x: number; y: number };
  size: { width: number; height: number };
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  props?: Record<string, any>;
}

export interface VFSFile {
  id: string;
  parentId: string | null;
  name: string;
  type: string; // MIME type
  content?: string; // Data URL - optional now, stored in IndexedDB
  size: number;
}

export interface VFSDirectory {
    id: string;
    parentId: string | null;
    name:string;
    type: 'directory';
    children: string[]; // Array of VFSNode ids
}

export type VFSNode = VFSFile | VFSDirectory;
export type VFS = Record<string, VFSNode>;

export interface SettingsState {
    theme: 'dark' | 'light' | 'classic';
    blur: boolean;
    rainbow: boolean;
    wallpaper: string;
    textShadow: boolean;
}