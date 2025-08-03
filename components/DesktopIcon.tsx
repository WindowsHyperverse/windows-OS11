import React from 'react';
import type { AppDefinition, SettingsState } from '../types';

interface DesktopIconProps {
  app: AppDefinition;
  onDoubleClick: (appId: string) => void;
  settings: SettingsState;
  position: { x: number; y: number };
  onMouseDown: (e: React.MouseEvent, appId: string) => void;
  onContextMenu: (e: React.MouseEvent, appId: string) => void;
}

const DesktopIcon: React.FC<DesktopIconProps> = ({ app, onDoubleClick, settings, position, onMouseDown, onContextMenu }) => {
  const isClassic = settings.theme === 'classic';
  const textColor = isClassic ? 'text-white' : settings.theme === 'dark' ? 'text-white' : 'text-black';
  const hoverBg = isClassic ? 'hover:bg-blue-800' : 'hover:bg-black/20';
  const shadowClass = !isClassic && settings.textShadow ? '[text-shadow:1px_1px_2px_var(--tw-shadow-color)]' : '';

  return (
    <div
      className={`absolute flex flex-col items-center justify-center space-y-1 p-2 cursor-pointer w-24 h-24 ${isClassic ? '' : 'rounded'} ${hoverBg}`}
      style={{ top: position.y, left: position.x }}
      onDoubleClick={() => onDoubleClick(app.id)}
      onMouseDown={(e) => onMouseDown(e, app.id)}
      onContextMenu={(e) => onContextMenu(e, app.id)}
    >
      <div className={`w-8 h-8 ${isClassic ? 'text-white': ''}`}>{app.icon}</div>
      <span className={`${textColor} text-xs text-center shadow-black ${shadowClass}`}>{app.name}</span>
    </div>
  );
};

export default DesktopIcon;