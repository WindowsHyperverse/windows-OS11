import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import type { WindowInstance, VFS, VFSFile, VFSDirectory, SettingsState, AppDefinition, VFSNode } from './types';
import { APPS, TrashFullIcon } from './constants';
import DesktopIcon from './components/DesktopIcon';
import Window from './components/Window';
import Taskbar from './components/Taskbar';
import StartMenu from './components/StartMenu';
import LiveWallpaper from './components/LiveWallpaper';
import ContextMenu from './components/ContextMenu';

const DB_NAME = 'WindowsOS_Files';
const DB_VERSION = 1;
const STORE_NAME = 'files';

let db: IDBDatabase;

const initDB = (): Promise<IDBDatabase> => {
    return new Promise((resolve, reject) => {
        if (db) return resolve(db);
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onerror = () => reject('IndexedDB error: ' + request.error);
        request.onsuccess = () => {
            db = request.result;
            resolve(db);
        };
        request.onupgradeneeded = () => {
            request.result.createObjectStore(STORE_NAME);
        };
    });
};

const storeFileContent = (id: string, content: string): Promise<void> => {
    return new Promise(async (resolve, reject) => {
        const db = await initDB();
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.put(content, id);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
};

const getFileContent = (id: string): Promise<string | undefined> => {
    return new Promise(async (resolve, reject) => {
        const db = await initDB();
        const transaction = db.transaction(STORE_NAME, 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get(id);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
};

const deleteFileContent = (id: string): Promise<void> => {
    return new Promise(async (resolve, reject) => {
        const db = await initDB();
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.delete(id);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
};

const initialVFS: VFS = {
  'C:': { id: 'C:', parentId: null, name: 'C:', type: 'directory', children: [] }
};

const initialInstalledApps = ['file-explorer', 'trash', 'notepad', 'browser', 'store', 'settings'];

const initialSettings: SettingsState = {
  theme: 'dark',
  blur: true,
  rainbow: false,
  wallpaper: 'https://images.unsplash.com/photo-1505423193794-53907a974594?q=80&w=1920&h=1080',
  textShadow: true,
};

const getStoredState = <T,>(key: string, defaultValue: T): T => {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
        console.warn(`Error reading localStorage key “${key}”:`, error);
        return defaultValue;
    }
};

const isDirectory = (node: VFSNode | undefined): node is VFSDirectory => {
    return !!node && node.type === 'directory';
};

const getDescendantIds = (currentVfs: VFS, nodeId: string): string[] => {
    const node = currentVfs[nodeId];
    if (!isDirectory(node)) return [];
    
    let descendants: string[] = [];
    for (const childId of node.children) {
        descendants.push(childId);
        descendants = descendants.concat(getDescendantIds(currentVfs, childId));
    }
    return descendants;
};


const App: React.FC = () => {
  const [windows, setWindows] = useState<WindowInstance[]>([]);
  const [nextZIndex, setNextZIndex] = useState(10);
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  
  const [settings, setSettings] = useState<SettingsState>(() => getStoredState('os_settings', initialSettings));
  const [installedApps, setInstalledApps] = useState<string[]>(() => getStoredState('os_installedApps', initialInstalledApps));
  const [vfs, setVfs] = useState<VFS>(() => getStoredState('os_vfs', initialVFS));
  const [trashedFileIds, setTrashedFileIds] = useState<string[]>(() => getStoredState('os_trashedFileIds', []));
  const [iconPositions, setIconPositions] = useState<Record<string, {x: number, y: number}>>(() => getStoredState('os_iconPositions', {}));
  
  const [draggingIcon, setDraggingIcon] = useState<{appId: string, offset: {x: number, y:number}} | null>(null);
  const desktopRef = useRef<HTMLElement>(null);
  const [contextMenu, setContextMenu] = useState<{x:number, y:number, appId: string} | null>(null);
  const [desktopContextMenu, setDesktopContextMenu] = useState<{x: number, y: number} | null>(null);
  
  useEffect(() => {
    initDB().catch(err => console.error("Failed to initialize IndexedDB", err));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('os_settings', JSON.stringify(settings));
    } catch (e) {
      console.error("Failed to save settings to localStorage:", e);
    }
  }, [settings]);
  
  useEffect(() => {
    try {
      localStorage.setItem('os_installedApps', JSON.stringify(installedApps));
    } catch (e) {
      console.error("Failed to save installed apps to localStorage:", e);
    }
  }, [installedApps]);

  useEffect(() => {
    try {
      localStorage.setItem('os_vfs', JSON.stringify(vfs));
    } catch (e) {
      console.error("Failed to save VFS to localStorage:", e);
      if (e instanceof DOMException && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
        alert("Error: Local storage is full. Could not save file system changes. Please remove large files to continue saving your work.");
      }
    }
  }, [vfs]);

  useEffect(() => {
    try {
      localStorage.setItem('os_trashedFileIds', JSON.stringify(trashedFileIds));
    } catch (e) {
      console.error("Failed to save trashed file IDs to localStorage:", e);
    }
  }, [trashedFileIds]);

  useEffect(() => {
    try {
      localStorage.setItem('os_iconPositions', JSON.stringify(iconPositions));
    } catch (e) {
      console.error("Failed to save icon positions to localStorage:", e);
    }
  }, [iconPositions]);

  const appsWithDynamicIcons = useMemo(() => {
    const TrashIconComponent = APPS.find(app => app.id === 'trash')?.icon;
    return APPS.map(app => {
        if (app.id === 'trash') {
            return { ...app, icon: trashedFileIds.length > 0 ? <TrashFullIcon /> : TrashIconComponent };
        }
        return app;
    })
  }, [trashedFileIds.length]);

  const appMap = useMemo(() => new Map(appsWithDynamicIcons.map(app => [app.id, app])), [appsWithDynamicIcons]);
  
  const desktopApps = useMemo(() => appsWithDynamicIcons.filter(app => installedApps.includes(app.id) && app.showOnDesktop !== false), [installedApps, appsWithDynamicIcons]);
  const startMenuApps = useMemo(() => appsWithDynamicIcons.filter(app => installedApps.includes(app.id)), [installedApps, appsWithDynamicIcons]);
  
  const childSettings = useMemo(() => {
    if (settings.theme === 'classic') {
      return { ...settings, blur: false, rainbow: false, textShadow: false };
    }
    return settings;
  }, [settings]);

  useEffect(() => {
    setIconPositions(currentPositions => {
        const newPositions = { ...currentPositions };
        desktopApps.forEach((app, index) => {
            if (!newPositions[app.id]) {
                const row = Math.floor(index / Math.floor((desktopRef.current?.clientHeight || window.innerHeight - 48) / 100));
                const col = index % Math.floor((desktopRef.current?.clientHeight || window.innerHeight - 48) / 100);
                newPositions[app.id] = { x: row * 100 + 16, y: col * 100 + 16 };
            }
        });
        return newPositions;
    });
  }, [desktopApps.length]);

  const openApp = useCallback((appId: string, props: Record<string, any> = {}) => {
    const app = appMap.get(appId);
    if (!app) return;
    
    const existingWindow = windows.find(win => win.appId === appId && !props.file && appId !== 'save-dialog');
    if (existingWindow) {
      focusWindow(existingWindow.id);
      return;
    }

    const newWindow: WindowInstance = {
      id: `win-${Date.now()}`,
      appId: app.id,
      title: props.file ? `${(props.file as VFSFile).name} - ${app.name}` : app.name,
      icon: app.icon,
      position: { x: Math.random() * 200 + 50, y: Math.random() * 100 + 50 },
      size: { width: 640, height: 480 },
      isMinimized: false,
      isMaximized: false,
      zIndex: nextZIndex,
      props,
    };

    setWindows(prev => [...prev, newWindow]);
    setNextZIndex(prev => prev + 1);
    setActiveWindowId(newWindow.id);
    setStartMenuOpen(false);
  }, [windows, nextZIndex, appMap]);

  const closeWindow = useCallback((id: string) => {
    setWindows(prev => prev.filter(win => win.id !== id));
    if (activeWindowId === id) {
        const remainingWindows = windows.filter(w => w.id !== id && !w.isMinimized);
        if (remainingWindows.length > 0) {
            const topWindow = remainingWindows.reduce((a, b) => a.zIndex > b.zIndex ? a : b);
            setActiveWindowId(topWindow.id);
        } else {
            setActiveWindowId(null);
        }
    }
  }, [windows, activeWindowId]);

  const addFilesToVfs = useCallback((files: VFSFile[], parentId: string) => {
    setVfs(prevVfs => {
        const newVfs = { ...prevVfs };
        const parentDir = newVfs[parentId];
        if (!isDirectory(parentDir)) {
            console.error("Invalid parent directory:", parentId);
            return prevVfs;
        }
        
        const newChildren = [...parentDir.children];
        
        files.forEach(file => {
            if (file.content !== undefined) {
                storeFileContent(file.id, file.content)
                    .catch(err => alert(`Failed to save content for ${file.name} to database.`));
            }
            const { content, ...fileMeta } = file;
            newVfs[file.id] = fileMeta;

            if (!newChildren.includes(file.id)) {
                newChildren.push(file.id);
            }
        });
        
        newVfs[parentId] = { ...parentDir, children: newChildren };
        
        return newVfs;
    });
  }, []);

  const permanentlyDeleteFile = useCallback((fileId: string) => {
      const idsToDelete = [fileId, ...getDescendantIds(vfs, fileId)];
      
      idsToDelete.forEach(id => {
          if (vfs[id] && vfs[id].type !== 'directory') {
              deleteFileContent(id).catch(err => console.error(`Failed to delete content for ${id}`, err));
          }
      });

      setVfs(prevVfs => {
          const newVfs = {...prevVfs};
          idsToDelete.forEach(id => {
            const node = newVfs[id];
            if (node && node.parentId) {
              const parent = newVfs[node.parentId] as VFSDirectory;
              if (parent) {
                  parent.children = parent.children.filter(childId => childId !== id);
              }
            }
            delete newVfs[id];
          });
          return newVfs;
      });
      setTrashedFileIds(prev => prev.filter(id => !idsToDelete.includes(id)));
  }, [vfs]);

  const handleSaveAs = useCallback((fileContent: string, file?: VFSFile) => {
    const onSaveCallback = (parentId: string, fileName: string, windowToCloseId: string) => {
        const parentDir = vfs[parentId] as VFSDirectory;
        if (isDirectory(parentDir)) {
            const existingFileId = parentDir.children.find(childId => vfs[childId]?.name === fileName && vfs[childId]?.type !== 'directory');
            if (existingFileId) {
                if (window.confirm(`'${fileName}' already exists. Do you want to replace it?`)) {
                    permanentlyDeleteFile(existingFileId);
                } else {
                    return; // Abort save, leave dialog open
                }
            }
        }

        // Use btoa(unescape(encodeURIComponent(str))) for correct UTF-8 handling.
        const dataUrl = 'data:text/plain;base64,' + btoa(unescape(encodeURIComponent(fileContent)));
        const newFile: VFSFile = {
            id: `file-${Date.now()}-${Math.random()}`,
            parentId,
            name: fileName,
            type: 'text/plain',
            size: fileContent.length,
            content: dataUrl,
        };
        addFilesToVfs([newFile], parentId);
        closeWindow(windowToCloseId);
    };

    openApp('save-dialog', {
        initialFileName: file?.name || 'Untitled.txt',
        onSave: onSaveCallback,
    });
  }, [vfs, addFilesToVfs, openApp, permanentlyDeleteFile, closeWindow]);

  const openFile = useCallback(async (file: VFSFile) => {
    try {
      const content = await getFileContent(file.id);
      if (content === undefined) {
        alert(`Could not load content for ${file.name}. File might be corrupt or not fully saved.`);
        return;
      }
      const fileWithContent = { ...file, content };

      const textMimeTypes = ['text/plain', 'text/html', 'text/css', 'text/javascript', 'application/json'];
      if (textMimeTypes.includes(file.type) || file.name.endsWith('.txt')) {
        openApp('notepad', { file: fileWithContent });
      } else {
        openApp('media-player', { file: fileWithContent });
      }
    } catch(err) {
      console.error("Failed to open file:", err);
      alert(`Error opening file ${file.name}.`);
    }
  }, [openApp]);
  
  const createDirectory = useCallback((parentId: string, name: string): string => {
    const newDirId = `dir-${Date.now()}-${Math.random()}`;
    const newDir: VFSDirectory = {
        id: newDirId,
        parentId,
        name,
        type: 'directory',
        children: []
    };

    setVfs(prevVfs => {
        const newVfs = { ...prevVfs };
        const parentDir = newVfs[parentId] as VFSDirectory;
        if(isDirectory(parentDir)) {
          newVfs[newDirId] = newDir;
          newVfs[parentId] = { ...parentDir, children: [...parentDir.children, newDirId] };
        }
        return newVfs;
    });
    return newDirId;
}, []);

  const deleteFile = useCallback((fileId: string) => {
    const fileNode = vfs[fileId];
    if (!fileNode || fileNode.parentId === null) return; // Cannot delete root

    setVfs(prevVfs => {
      const newVfs = { ...prevVfs };
      const parentDir = newVfs[fileNode.parentId!] as VFSDirectory;
      if (isDirectory(parentDir)) {
        newVfs[parentDir.id] = { ...parentDir, children: parentDir.children.filter(id => id !== fileId) };
        setTrashedFileIds(prev => [...prev, fileId]);
      }
      return newVfs;
    });
  }, [vfs]);

  const restoreFile = useCallback((fileId: string) => {
      const fileNode = vfs[fileId];
      if (!fileNode || !fileNode.parentId) return;

      setVfs(prevVfs => {
          const newVfs = { ...prevVfs };
          const parentDir = newVfs[fileNode.parentId!] as VFSDirectory;
          if (isDirectory(parentDir) && !parentDir.children.includes(fileId)) {
              newVfs[parentDir.id] = { ...parentDir, children: [...parentDir.children, fileId] };
          }
          return newVfs;
      });
      setTrashedFileIds(prev => prev.filter(id => id !== fileId));
  }, [vfs]);

  const emptyTrash = useCallback(() => {
      const allIdsToDelete: string[] = [];
      trashedFileIds.forEach(trashedId => {
          allIdsToDelete.push(trashedId, ...getDescendantIds(vfs, trashedId));
      });
      
      const uniqueIdsToDelete = [...new Set(allIdsToDelete)];
      uniqueIdsToDelete.forEach(id => {
          if (vfs[id] && vfs[id].type !== 'directory') {
              deleteFileContent(id).catch(err => console.error(`Failed to delete content for ${id}`, err));
          }
      });
      
      setVfs(prevVfs => {
          const newVfs = {...prevVfs};
          uniqueIdsToDelete.forEach(id => delete newVfs[id]);
          return newVfs;
      });
      setTrashedFileIds([]);
  }, [trashedFileIds, vfs]);
  
  const renameFile = useCallback((fileId: string, newName: string) => {
    setVfs(prevVfs => {
      const newVfs = { ...prevVfs };
      const file = newVfs[fileId];
      if(file) {
        newVfs[fileId] = { ...file, name: newName };
      }
      return newVfs;
    });
  }, []);
  
  const onInstall = useCallback((appId: string) => {
    if (!installedApps.includes(appId)) {
      setInstalledApps(prev => [...prev, appId]);
      alert(`${appMap.get(appId)?.name || 'App'} has been installed!`);
    }
  }, [installedApps, appMap]);

  const uninstallApp = useCallback((appId: string) => {
    const coreApps = ['settings', 'store', 'trash', 'file-explorer', 'browser', 'notepad'];
    if (coreApps.includes(appId)) {
        alert("This is a core system app and cannot be uninstalled.");
        return;
    }
    if (installedApps.includes(appId)) {
      setInstalledApps(prev => prev.filter(id => id !== appId));
      alert(`${appMap.get(appId)?.name || 'App'} has been uninstalled!`);
    }
  }, [installedApps, appMap]);
  
  const focusWindow = useCallback((id: string) => {
      if (id === activeWindowId) return;

      setWindows(prev => 
        prev.map(win => 
          win.id === id ? { ...win, zIndex: nextZIndex, isMinimized: false } : win
        )
      );
      setNextZIndex(prev => prev + 1);
      setActiveWindowId(id);
  }, [activeWindowId, nextZIndex]);

  const minimizeWindow = useCallback((id: string) => {
    setWindows(prev => 
      prev.map(win => 
        win.id === id ? { ...win, isMinimized: true } : win
      )
    );
    if (activeWindowId === id) {
        const otherWindows = windows.filter(w => w.id !== id && !w.isMinimized);
        if (otherWindows.length > 0) {
            setActiveWindowId(otherWindows.sort((a,b) => b.zIndex - a.zIndex)[0].id);
        } else {
            setActiveWindowId(null);
        }
    }
  }, [windows, activeWindowId]);
  
  const maximizeWindow = useCallback((id: string) => {
      setWindows(prev => 
        prev.map(win => 
          win.id === id ? { ...win, isMaximized: !win.isMaximized } : win
        )
      );
      focusWindow(id);
  }, [focusWindow]);

  const handleTaskbarIconClick = useCallback((id: string) => {
      const win = windows.find(w => w.id === id);
      if (win) {
          if (win.isMinimized || id !== activeWindowId) {
              focusWindow(id);
          } else {
              minimizeWindow(id);
          }
      }
  }, [windows, activeWindowId, focusWindow, minimizeWindow]);

  const handlePositionChange = useCallback((id: string, pos: {x: number, y: number}) => {
    setWindows(prev => 
        prev.map(win => 
            win.id === id ? { ...win, position: pos } : win
        )
    );
  }, []);

  const handleIconMouseDown = useCallback((e: React.MouseEvent, appId: string) => {
    setDraggingIcon({
      appId,
      offset: {
        x: e.clientX - (iconPositions[appId]?.x || 0),
        y: e.clientY - (iconPositions[appId]?.y || 0),
      }
    });
    setContextMenu(null);
    setDesktopContextMenu(null);
  }, [iconPositions]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (draggingIcon) {
      e.preventDefault();
      setIconPositions(prev => ({
        ...prev,
        [draggingIcon.appId]: {
          x: e.clientX - draggingIcon.offset.x,
          y: e.clientY - draggingIcon.offset.y
        }
      }));
    }
  }, [draggingIcon]);

  const handleMouseUp = useCallback(() => {
    setDraggingIcon(null);
  }, []);

  const handleIconContextMenu = useCallback((e: React.MouseEvent, appId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setDesktopContextMenu(null);
    setContextMenu({ x: e.clientX, y: e.clientY, appId });
  }, []);

  const handleDesktopContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setContextMenu(null);
    setDesktopContextMenu({ x: e.clientX, y: e.clientY });
  }, []);
  
  const handleNewTextDocument = useCallback(() => {
    let name = 'New Text Document.txt';
    let counter = 2;
    const parentDir = vfs['C:'] as VFSDirectory;
    
    if (isDirectory(parentDir)) {
        const existingNames = parentDir.children.map(id => vfs[id]?.name);
        while(existingNames.includes(name)) {
            name = `New Text Document (${counter}).txt`;
            counter++;
        }
    }
    
    const fileId = `file-${Date.now()}`;
    const newFile: VFSFile = {
        id: fileId,
        parentId: 'C:',
        name,
        type: 'text/plain',
        content: '', // Notepad expects content prop
        size: 0,
    };
    
    addFilesToVfs([newFile], 'C:');
    openApp('notepad', { file: newFile });
  }, [vfs, addFilesToVfs, openApp]);

  useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  const wallpaperStyle = settings.wallpaper.startsWith('#')
    ? { backgroundColor: settings.wallpaper }
    : settings.wallpaper === 'live' 
    ? {} 
    : { backgroundImage: `url(${settings.wallpaper})` };
  
  const iconContextMenuItems = contextMenu ? [
    { label: 'Open', action: () => openApp(contextMenu.appId) },
    { label: 'Uninstall', action: () => uninstallApp(contextMenu.appId) }
  ] : [];

  const desktopContextMenuItems = useMemo(() => [
    { label: 'Refresh', action: () => {} },
    { label: 'New Text Document', action: handleNewTextDocument },
    { label: 'Open Terminal', action: () => openApp('terminal') },
    { label: 'Personalize', action: () => openApp('settings') },
  ], [handleNewTextDocument, openApp]);

  return (
    <div 
        className="w-screen h-screen bg-cover bg-center overflow-hidden" 
        style={wallpaperStyle}
        onClick={() => {
          setContextMenu(null);
          setDesktopContextMenu(null);
        }}
        onContextMenu={handleDesktopContextMenu}
    >
      {settings.wallpaper === 'live' && <LiveWallpaper />}
      <main ref={desktopRef} className="w-full h-full relative z-10">
        {desktopApps.map(app => (
            iconPositions[app.id] &&
            <DesktopIcon 
                key={app.id} 
                app={app} 
                onDoubleClick={() => openApp(app.id)} 
                settings={childSettings}
                position={iconPositions[app.id]}
                onMouseDown={handleIconMouseDown}
                onContextMenu={handleIconContextMenu}
            />
        ))}
      </main>

      {windows.map(win => {
        const app = appMap.get(win.appId);
        if (!app) return null;
        const AppToRender = app.component;
        
        let appProps: Record<string, any> = { ...win.props, settings: childSettings, id: win.id, onClose: closeWindow };
        if (win.appId === 'file-explorer') {
            appProps = { ...appProps, vfs, onOpenFile: openFile, onAddFiles: addFilesToVfs, onDeleteFile: deleteFile, onRenameFile: renameFile, onCreateDirectory: createDirectory };
        } else if (win.appId === 'store') {
            appProps = { ...appProps, apps: APPS, installedApps, onInstall, onOpen: openApp };
        } else if (win.appId === 'settings') {
            appProps = { ...appProps, onSettingsChange: setSettings };
        } else if (win.appId === 'trash') {
            appProps = { ...appProps, vfs, trashedFileIds, onRestoreFile: restoreFile, onPermanentlyDeleteFile: permanentlyDeleteFile, onEmptyTrash: emptyTrash };
        } else if (win.appId === 'terminal') {
            appProps = { ...appProps, vfs, onSettingsChange: setSettings, openApp, installedApps };
        } else if (win.appId === 'notepad') {
            appProps = { ...appProps, file: win.props?.file, onSaveAs: handleSaveAs };
        } else if (win.appId === 'save-dialog') {
            appProps = { ...appProps, vfs: vfs };
        }


        return (
          AppToRender && (
            <Window
              key={win.id}
              id={win.id}
              title={win.title}
              icon={app.icon}
              initialPosition={win.position}
              initialSize={win.size}
              isMaximized={win.isMaximized}
              isMinimized={win.isMinimized}
              zIndex={win.zIndex}
              isActive={activeWindowId === win.id}
              onClose={closeWindow}
              onMinimize={minimizeWindow}
              onMaximize={maximizeWindow}
              onFocus={focusWindow}
              onPositionChange={handlePositionChange}
              settings={childSettings}
            >
              <AppToRender {...appProps} />
            </Window>
          )
        );
      })}

      {startMenuOpen && <StartMenu apps={startMenuApps} onAppClick={(appId) => openApp(appId)} onClose={() => setStartMenuOpen(false)} settings={childSettings}/>}
      
      {contextMenu && <ContextMenu x={contextMenu.x} y={contextMenu.y} items={iconContextMenuItems} theme={childSettings.theme} />}
      {desktopContextMenu && <ContextMenu x={desktopContextMenu.x} y={desktopContextMenu.y} items={desktopContextMenuItems} theme={childSettings.theme} />}


      <Taskbar
        windows={windows}
        onStartClick={() => setStartMenuOpen(prev => !prev)}
        onTaskbarIconClick={handleTaskbarIconClick}
        activeWindowId={activeWindowId}
        settings={childSettings}
      />
    </div>
  );
};

export default App;
