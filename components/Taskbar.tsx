import React from 'react';
import type { WindowInstance, SettingsState } from '../types';
import Clock from './Clock';

interface TaskbarProps {
  windows: WindowInstance[];
  onStartClick: () => void;
  onTaskbarIconClick: (windowId: string) => void;
  activeWindowId: string | null;
  settings: SettingsState;
}

const WindowsLogo = () => (
    <svg viewBox="0 0 102 102" fill="currentColor" width="24" height="24">
        <path d="M0 0 H 48 V 48 H 0 Z M 54 0 H 102 V 48 H 54 Z M 0 54 H 48 V 102 H 0 Z M 54 54 H 102 V 102 H 54 Z"></path>
    </svg>
);

const ClassicStartButton = () => (
    <div className="flex items-center space-x-2">
        <svg viewBox="0 0 102 102" fill="currentColor" width="20" height="20">
            <path d="M0 0 H 48 V 48 H 0 Z M 54 0 H 102 V 48 H 54 Z M 0 54 H 48 V 102 H 0 Z M 54 54 H 102 V 102 H 54 Z"></path>
        </svg>
        <span className="font-bold">Start</span>
    </div>
);


const Taskbar: React.FC<TaskbarProps> = ({ windows, onStartClick, onTaskbarIconClick, activeWindowId, settings }) => {
  const isClassic = settings.theme === 'classic';
  const shadowClass = !isClassic && settings.textShadow ? 'shadow-black [text-shadow:1px_1px_1px_var(--tw-shadow-color)]' : '';

  const taskbarStyle = isClassic
    ? 'bg-[#C0C0C0]'
    : settings.theme === 'dark'
    ? 'bg-gray-900/80'
    : 'bg-gray-300/80';
  
  const textStyle = isClassic ? 'text-black' : settings.theme === 'dark' ? 'text-white' : 'text-black';

  const classicButtonStyle = "px-2 py-1 bg-[#C0C0C0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 active:border-t-gray-800 active:border-l-gray-800 active:border-b-white active:border-r-white flex items-center space-x-2 w-40 text-left";
  const classicActiveStyle = "border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white bg-gray-300";

  const modernHoverStyle = settings.theme === 'dark' ? 'hover:bg-white/20' : 'hover:bg-black/20';
  const modernActiveStyle = settings.theme === 'dark' ? 'bg-white/30' : 'bg-black/30';

  return (
    <div className={`absolute bottom-0 left-0 right-0 h-12 flex items-center justify-between z-30 px-2 shadow-lg ${taskbarStyle} ${settings.blur && !isClassic ? 'backdrop-blur-md' : ''}`}>
      <div className="flex items-center space-x-2 flex-1 overflow-hidden">
        <button
          className={`${textStyle} ${isClassic ? classicButtonStyle : `p-2 rounded ${modernHoverStyle}`}`}
          onClick={onStartClick}
        >
          {isClassic ? <ClassicStartButton /> : <WindowsLogo />}
        </button>
        {windows.map((win) => {
          const isActive = activeWindowId === win.id;
          const buttonClasses = isClassic 
            ? `${classicButtonStyle} ${isActive && !win.isMinimized ? classicActiveStyle : ''}`
            : `flex items-center space-x-2 px-2 py-1 rounded transition-colors duration-200 w-40 text-left ${isActive ? modernActiveStyle : `bg-transparent ${modernHoverStyle}`} ${win.isMinimized ? 'border-b-2 border-blue-400' : 'border-b-2 border-transparent'}`;

          return (
            <button
              key={win.id}
              onClick={() => onTaskbarIconClick(win.id)}
              className={`${textStyle} ${buttonClasses}`}
              title={win.title}
            >
              <div className="w-5 h-5 flex-shrink-0">{win.icon}</div>
              <span className={`text-xs truncate ${shadowClass}`}>{win.title}</span>
            </button>
          )
        })}
      </div>
      <Clock settings={settings} />
    </div>
  );
};

export default Taskbar;