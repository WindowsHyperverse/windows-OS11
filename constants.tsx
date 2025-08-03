import React from 'react';
import type { AppDefinition } from './types';
import Notepad from './apps/Notepad';
import Browser from './apps/Browser';
import Trash from './apps/Trash';
import FileExplorer from './apps/FileExplorer';
import MediaPlayer from './apps/MediaPlayer';
import Store from './apps/Store';
import Calculator from './apps/Calculator';
import TicTacToe from './apps/TicTacToe';
import Chess from './apps/Chess';
import Settings from './apps/Settings';
import Winver from './apps/Winver';
import Terminal from './apps/Terminal';
import SaveDialog from './apps/SaveDialog';


const NotepadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.6a2 2 0 0 0-.6-1.4L13.4 2z"></path><path d="M13 2v6h6"></path></svg>
);
const BrowserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M2 12h20"></path><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
);
const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
);
export const TrashFullIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18m-2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m-6 5v6m4-6v6"/></svg>
);
const FileExplorerIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"></path>
    </svg>
);
const MediaPlayerIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"></rect>
        <line x1="7" y1="2" x2="7" y2="22"></line>
        <line x1="17" y1="2" x2="17" y2="22"></line>
        <line x1="2" y1="12" x2="22" y2="12"></line>
        <line x1="2" y1="7" x2="7" y2="7"></line>
        <line x1="2" y1="17" x2="7" y2="17"></line>
        <line x1="17" y1="17" x2="22" y2="17"></line>
        <line x1="17" y1="7" x2="22" y2="7"></line>
    </svg>
);

const StoreIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
        <path d="M16 7.5l-8 3"></path><path d="M8 7.5l8 3"></path>
        <path d="M12 21l-2-10"></path><path d="M12 21l2-10"></path>
        <path d="M5 21h14"></path>
    </svg>
);
const CalculatorIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect>
        <line x1="8" y1="6" x2="16" y2="6"></line>
        <line x1="12" y1="10" x2="12" y2="18"></line>
        <line x1="8" y1="14" x2="16" y2="14"></line>
    </svg>
);
const TicTacToeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="3" y1="3" x2="21" y2="21"></line>
        <line x1="21" y1="3" x2="3" y2="21"></line>
        <circle cx="12" cy="12" r="10"></circle>
    </svg>
);
const ChessIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8Z"></path>
        <path d="M18 14v2a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-2"></path>
        <path d="M4 18v2h16v-2"></path><path d="M12 6V2"></path>
        <path d="M8 2h8"></path>
    </svg>
);
const SettingsIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"></circle>
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
    </svg>
);

const WinverIcon = () => (
    <svg viewBox="0 0 102 102" fill="currentColor" width="24" height="24" className="text-blue-500">
        <path d="M0 0 H 48 V 48 H 0 Z M 54 0 H 102 V 48 H 54 Z M 0 54 H 48 V 102 H 0 Z M 54 54 H 102 V 102 H 54 Z"></path>
    </svg>
);

const TerminalIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="4 17 10 11 4 5"></polyline>
        <line x1="12" y1="19" x2="20" y2="19"></line>
    </svg>
);

const SaveIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
);


export const APPS: AppDefinition[] = [
  { id: 'file-explorer', name: 'File Explorer', icon: <FileExplorerIcon />, component: FileExplorer, showOnDesktop: true },
  { id: 'trash', name: 'Trash Bin', icon: <TrashIcon />, component: Trash, showOnDesktop: true },
  { id: 'notepad', name: 'Notepad', icon: <NotepadIcon />, component: Notepad, showOnDesktop: true },
  { id: 'browser', name: 'Browser', icon: <BrowserIcon />, component: Browser, showOnDesktop: true },
  { id: 'store', name: 'Store', icon: <StoreIcon />, component: Store, showOnDesktop: true },
  { id: 'settings', name: 'Settings', icon: <SettingsIcon />, component: Settings, showOnDesktop: true },
  { id: 'media-player', name: 'Media Player', icon: <MediaPlayerIcon />, component: MediaPlayer, showOnDesktop: false },
  { id: 'calculator', name: 'Calculator', icon: <CalculatorIcon />, component: Calculator, showOnDesktop: false, showInStore: true },
  { id: 'tictactoe', name: 'Tic-Tac-Toe', icon: <TicTacToeIcon />, component: TicTacToe, showOnDesktop: false, showInStore: true },
  { id: 'chess', name: 'Chess', icon: <ChessIcon />, component: Chess, showOnDesktop: false, showInStore: true },
  { id: 'winver', name: 'Winver', icon: <WinverIcon />, component: Winver, showOnDesktop: false, showInStore: true },
  { id: 'terminal', name: 'Terminal', icon: <TerminalIcon />, component: Terminal, showOnDesktop: false, showInStore: true },
  { id: 'save-dialog', name: 'Save As', icon: <SaveIcon />, component: SaveDialog, showOnDesktop: false, showInStore: false },
];
