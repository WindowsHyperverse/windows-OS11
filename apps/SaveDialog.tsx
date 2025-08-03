import React, { useState, useEffect } from 'react';
import type { VFS, VFSNode, SettingsState, VFSDirectory } from '../types';

interface SaveDialogProps {
  vfs: VFS;
  settings: SettingsState;
  initialFileName: string;
  onSave: (parentId: string, fileName: string, windowId: string) => void;
  onClose: (id: string) => void;
  id: string; // window id
}

const isDirectory = (node: VFSNode | undefined): node is VFSDirectory => {
    return !!node && node.type === 'directory';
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

const SaveDialog: React.FC<SaveDialogProps> = ({ vfs, settings, initialFileName, onSave, onClose, id }) => {
    const [currentDirectoryId, setCurrentDirectoryId] = useState('C:');
    const [fileName, setFileName] = useState(initialFileName);

    const currentDirectory = vfs[currentDirectoryId] as VFSDirectory;
    const directories = (currentDirectory?.children || []).map(id => vfs[id]).filter(item => item && isDirectory(item));
    const path = getPath(vfs, currentDirectoryId);

    useEffect(() => {
        if (!vfs[currentDirectoryId]) {
            setCurrentDirectoryId('C:');
        }
    }, [vfs, currentDirectoryId]);

    const handleNavigate = (dirId: string) => {
        setCurrentDirectoryId(dirId);
    };

    const handleGoUp = () => {
        if (currentDirectory?.parentId) {
            handleNavigate(currentDirectory.parentId);
        }
    };

    const handleSave = () => {
        if (fileName.trim()) {
            onSave(currentDirectoryId, fileName.trim(), id);
        } else {
            alert("File name cannot be empty.");
        }
    };

    const isDark = settings.theme === 'dark';
    const isClassic = settings.theme === 'classic';

    const bgClass = isClassic ? 'bg-[#C0C0C0]' : isDark ? 'bg-gray-800' : 'bg-white';
    const textClass = isClassic ? 'text-black' : isDark ? 'text-white' : 'text-gray-900';
    const emptyTextClass = isClassic ? 'text-black' : isDark ? 'text-gray-400' : 'text-gray-500';
    const itemHoverClass = isClassic ? 'hover:bg-[#000080] hover:text-white' : isDark ? 'hover:bg-gray-700' : 'hover:bg-blue-100';
    const classicButton = 'px-3 py-1 bg-[#C0C0C0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 active:border-t-gray-800 active:border-l-gray-800 active:border-b-white active:border-r-white text-black text-sm';
    const modernButton = "px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600";
    const inputClass = `w-full p-1 border text-sm ${isClassic ? 'bg-white border-black' : (isDark ? 'bg-gray-700 border-gray-500' : 'bg-gray-200 border-gray-400')}`;

    return (
        <div className={`w-full h-full flex flex-col ${bgClass} ${textClass}`}>
            <div className={`flex-shrink-0 p-2 border-b ${isClassic ? 'border-gray-800' : (isDark ? 'border-gray-700' : 'border-gray-300')} flex items-center gap-2`}>
                <button onClick={handleGoUp} disabled={!currentDirectory?.parentId} className={isClassic ? classicButton : modernButton} aria-label="Go up">↑</button>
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
            <div className="flex-grow p-4 overflow-y-auto">
                {directories.length === 0 ? (
                    <div className={`${emptyTextClass} text-center pt-10`}>This folder has no subfolders.</div>
                ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
                        {directories.map(item => (
                            <div
                                key={item.id}
                                className={`flex flex-col items-center justify-start p-2 cursor-pointer text-center ${itemHoverClass} ${!isClassic && 'rounded'}`}
                                onDoubleClick={() => handleNavigate(item.id)}
                            >
                                <div className="text-4xl mb-2">📁</div>
                                <span className={`text-xs break-words w-full ${textClass}`}>{item.name}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            <div className={`flex-shrink-0 p-2 border-t ${isClassic ? 'border-t-white' : (isDark ? 'border-gray-700' : 'border-gray-300')} flex items-center gap-4`}>
                <label htmlFor="filename" className="text-sm flex-shrink-0">File name:</label>
                <input
                    id="filename"
                    type="text"
                    value={fileName}
                    onChange={e => setFileName(e.target.value)}
                    className={inputClass}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleSave() }}
                />
                <div className="flex gap-2">
                    <button onClick={handleSave} className={isClassic ? classicButton : modernButton}>Save</button>
                    <button onClick={() => onClose(id)} className={isClassic ? classicButton : `px-3 py-1 text-sm rounded ${isDark ? 'bg-gray-600' : 'bg-gray-200'} hover:bg-gray-500`}>Cancel</button>
                </div>
            </div>
        </div>
    );
};

export default SaveDialog;
