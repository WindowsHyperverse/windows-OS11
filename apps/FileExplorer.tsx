import React, { useRef, useState, useEffect } from 'react';
import type { VFS, VFSFile, VFSNode, SettingsState, VFSDirectory } from '../types';
import ContextMenu from '../components/ContextMenu';

interface FileExplorerProps {
  vfs: VFS;
  onOpenFile: (file: VFSFile) => void;
  onAddFiles: (files: VFSFile[], parentId: string) => void;
  onDeleteFile: (fileId: string) => void;
  onRenameFile: (fileId: string, newName: string) => void;
  onCreateDirectory: (parentId: string, name: string) => string;
  settings: SettingsState;
}

const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return '🖼️';
    if (mimeType.startsWith('video/')) return '🎞️';
    if (mimeType.startsWith('audio/')) return '🎵';
    if (mimeType === 'application/pdf') return '📄';
    if (mimeType === 'directory') return '📁';
    return '📝';
};

const getPath = (vfs: VFS, dirId: string): VFSNode[] => {
    const path: VFSNode[] = [];
    let current = vfs[dirId];
    while (current) {
        path.unshift(current);
        if (current.parentId && vfs[current.parentId]) {
            current = vfs[current.parentId];
        } else {
            break;
        }
    }
    return path;
};


const FileExplorer: React.FC<FileExplorerProps> = ({ vfs, onOpenFile, onAddFiles, onDeleteFile, onRenameFile, onCreateDirectory, settings }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; fileId: string; } | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [currentDirectoryId, setCurrentDirectoryId] = useState('C:');

  const currentDirectory = vfs[currentDirectoryId] as VFSDirectory;
  const items = (currentDirectory?.children || []).map(id => vfs[id]).filter(Boolean);
  const path = getPath(vfs, currentDirectoryId);

  useEffect(() => {
    if (!vfs[currentDirectoryId]) {
        setCurrentDirectoryId('C:');
    }
  }, [vfs, currentDirectoryId]);


  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newVfsFiles: VFSFile[] = await Promise.all(
      Array.from(files).map(file => {
        return new Promise<VFSFile>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            resolve({
              id: `file-${Date.now()}-${Math.random()}`,
              parentId: currentDirectoryId,
              name: file.name,
              type: file.type,
              size: file.size,
              content: reader.result as string,
            });
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      })
    );

    onAddFiles(newVfsFiles, currentDirectoryId);
    if(event.target) {
        event.target.value = "";
    }
  };
  
  const handleNavigate = (dirId: string) => {
      setCurrentDirectoryId(dirId);
      setContextMenu(null);
      setRenamingId(null);
  };
  
  const handleGoUp = () => {
      if (currentDirectory?.parentId) {
          handleNavigate(currentDirectory.parentId);
      }
  };
  
  const handleCreateFolder = () => {
      const baseName = 'New Folder';
      let name = baseName;
      let counter = 2;
      while(items.some(item => item.name === name)) {
          name = `${baseName} (${counter})`;
          counter++;
      }
      const newDirId = onCreateDirectory(currentDirectoryId, name);
      setRenamingId(newDirId);
  }

  const handleContextMenu = (e: React.MouseEvent, fileId: string) => {
      e.preventDefault();
      setContextMenu({ x: e.clientX, y: e.clientY, fileId });
  };
  
  const handleRename = (fileId: string, newName: string) => {
    if (newName && newName.trim() !== '' && !items.some(i => i.id !== fileId && i.name === newName.trim())) {
        onRenameFile(fileId, newName.trim());
    }
    setRenamingId(null);
    setContextMenu(null);
  };
  
  useEffect(() => {
    const handleClick = () => setContextMenu(null);
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);
  
  const menuItems = contextMenu ? [
        { label: 'Rename', action: () => { setRenamingId(contextMenu.fileId); setContextMenu(null); } },
        { label: 'Delete', action: () => { onDeleteFile(contextMenu.fileId); setContextMenu(null); } },
  ] : [];

  const isDark = settings.theme === 'dark';
  const isClassic = settings.theme === 'classic';

  const bgClass = isClassic ? 'bg-[#C0C0C0]' : isDark ? 'bg-gray-800' : 'bg-white';
  const textClass = isClassic ? 'text-black' : isDark ? 'text-white' : 'text-gray-900';
  const emptyTextClass = isClassic ? 'text-black' : isDark ? 'text-gray-400' : 'text-gray-500';
  const itemHoverClass = isClassic ? 'hover:bg-[#000080] hover:text-white' : isDark ? 'hover:bg-gray-700' : 'hover:bg-blue-100';
  const classicButton = 'px-3 py-1 bg-[#C0C0C0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 active:border-t-gray-800 active:border-l-gray-800 active:border-b-white active:border-r-white text-black text-sm';
  const modernButton = "px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600";

  return (
    <div className={`w-full h-full flex flex-col ${bgClass} ${textClass}`}>
      <div className={`flex-shrink-0 p-2 border-b ${isClassic ? 'border-gray-800' : (isDark ? 'border-gray-700' : 'border-gray-300')} flex items-center gap-2`}>
        <button onClick={handleGoUp} disabled={!currentDirectory?.parentId} className={isClassic ? classicButton : modernButton} aria-label="Go up">↑</button>
        <button onClick={() => fileInputRef.current?.click()} className={isClassic ? classicButton : modernButton}>Upload</button>
        <button onClick={handleCreateFolder} className={isClassic ? classicButton : modernButton}>New Folder</button>
        <input type="file" ref={fileInputRef} multiple onChange={handleFileChange} className="hidden" accept="image/*,video/*,audio/*,.pdf"/>
        <div className="flex items-center text-sm overflow-hidden whitespace-nowrap">
            {path.map((p, i) => (
                <React.Fragment key={p.id}>
                    <span onClick={() => handleNavigate(p.id)} className="cursor-pointer hover:underline">
                        {p.name === 'C:' ? 'C:\\' : p.name}
                    </span>
                    {i < path.length - 1 && <span className="mx-1">{isClassic ? '\\' : '>'}</span>}
                </React.Fragment>
            ))}
        </div>
      </div>
      <div className="flex-grow p-4 overflow-y-auto" onClick={() => setRenamingId(null)}>
        {!items || items.length === 0 ? (
            <div className={`${emptyTextClass} text-center pt-10`}>This folder is empty.</div>
        ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
            {items.map(item => (
                <div
                    key={item.id}
                    className={`flex flex-col items-center justify-start p-2 cursor-pointer text-center ${itemHoverClass} ${!isClassic && 'rounded'}`}
                    onDoubleClick={() => { if(renamingId !== item.id) { item.type === 'directory' ? handleNavigate(item.id) : onOpenFile(item as VFSFile)}}}
                    onContextMenu={(e) => handleContextMenu(e, item.id)}
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="text-4xl mb-2">{getFileIcon(item.type)}</div>
                    {renamingId === item.id ? (
                        <input
                            type="text"
                            defaultValue={item.name}
                            className={`text-xs w-full border text-center ${isClassic ? 'bg-white border-black' : (isDark ? 'bg-gray-600 text-white' : 'bg-white text-black')}`}
                            autoFocus
                            onBlur={(e) => handleRename(item.id, e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
                            onClick={(e) => e.stopPropagation()}
                        />
                    ) : (
                        <span className={`text-xs break-words w-full ${textClass}`}>{item.name}</span>
                    )}
                </div>
            ))}
            </div>
        )}
      </div>
      {contextMenu && <ContextMenu x={contextMenu.x} y={contextMenu.y} items={menuItems} theme={settings.theme} />}
    </div>
  );
};

export default FileExplorer;