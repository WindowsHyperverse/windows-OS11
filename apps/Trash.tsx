import React from 'react';
import type { VFS, VFSFile, SettingsState } from '../types';

interface TrashProps {
    vfs: VFS;
    trashedFileIds: string[];
    onRestoreFile: (fileId: string) => void;
    onPermanentlyDeleteFile: (fileId: string) => void;
    onEmptyTrash: () => void;
    settings: SettingsState;
}

const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return '🖼️';
    if (mimeType.startsWith('video/')) return '🎞️';
    if (mimeType.startsWith('audio/')) return '🎵';
    if (mimeType === 'application/pdf') return '📄';
    return '📝';
};

const Trash: React.FC<TrashProps> = ({ vfs, trashedFileIds, onRestoreFile, onPermanentlyDeleteFile, onEmptyTrash, settings }) => {
  
  const trashedItems = trashedFileIds.map(id => vfs[id]).filter(Boolean) as VFSFile[];

  const isDark = settings.theme === 'dark';
  const isClassic = settings.theme === 'classic';

  const bgClass = isClassic ? 'bg-[#C0C0C0]' : isDark ? 'bg-gray-800' : 'bg-white';
  const textClass = isClassic ? 'text-black' : isDark ? 'text-white' : 'text-gray-900';
  const emptyTextClass = isClassic ? 'text-black' : isDark ? 'text-gray-400' : 'text-gray-500';
  const itemHoverClass = isClassic ? 'hover:bg-blue-800 hover:text-white' : isDark ? 'hover:bg-gray-700' : 'hover:bg-blue-100';
  const headerClass = isClassic ? 'border-b-2 border-t-white border-l-white border-r-gray-800 border-b-gray-800' : isDark ? 'border-gray-700' : 'border-gray-300';
  
  const classicButton = `px-3 py-1 text-sm bg-[#C0C0C0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 active:border-t-gray-800 active:border-l-gray-800 active:border-b-white active:border-r-white text-black`;
  const classicDangerButton = classicButton; // Same style, different color handled by text
  
  const buttonClass = `px-3 py-1 text-sm rounded ${isDark ? 'bg-gray-600 hover:bg-gray-500' : 'bg-gray-200 hover:bg-gray-300'}`;
  const dangerButtonClass = `px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700`;

  return (
    <div className={`w-full h-full flex flex-col ${bgClass} ${textClass}`}>
      <div className={`flex-shrink-0 p-2 border-b ${headerClass} flex items-center space-x-2`}>
        <button onClick={onEmptyTrash} disabled={trashedItems.length === 0} className={isClassic ? classicDangerButton : dangerButtonClass}>
          Empty Trash
        </button>
      </div>
      <div className="flex-grow p-4 overflow-y-auto">
        {trashedItems.length === 0 ? (
          <div className={`text-center pt-10 ${emptyTextClass}`}>The Trash is empty.</div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
            {trashedItems.map(item => (
              <div key={item.id} className={`flex flex-col items-center justify-start p-2 text-center ${isClassic ? '' : 'rounded'}`}>
                <div className="text-4xl mb-2">{getFileIcon(item.type)}</div>
                <span className={`text-xs break-words w-full mb-2 ${textClass}`}>{item.name}</span>
                <div className="flex space-x-1">
                    <button onClick={() => onRestoreFile(item.id)} className={`${isClassic ? classicButton : buttonClass} text-xs`}>Restore</button>
                    <button onClick={() => onPermanentlyDeleteFile(item.id)} className={`${isClassic ? classicDangerButton : dangerButtonClass} text-xs`}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Trash;