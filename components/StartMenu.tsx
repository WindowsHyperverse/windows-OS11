import React from 'react';
import type { AppDefinition, SettingsState } from '../types';

interface StartMenuProps {
  apps: AppDefinition[];
  onAppClick: (appId: string) => void;
  onClose: () => void;
  settings: SettingsState;
}

const StartMenu: React.FC<StartMenuProps> = ({ apps, onAppClick, onClose, settings }) => {
  const isClassic = settings.theme === 'classic';

  const menuStyle = isClassic 
    ? 'bg-[#C0C0C0] text-black border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800'
    : settings.theme === 'dark'
    ? 'bg-gray-800/80 text-white'
    : 'bg-gray-200/80 text-black';
  
  const hoverStyle = isClassic
    ? 'hover:bg-[#000080] hover:text-white'
    : settings.theme === 'dark' ? 'hover:bg-white/20' : 'hover:bg-black/20';
  
  const separatorStyle = isClassic
    ? 'border-t-2 border-b-2 border-t-gray-800 border-b-white'
    : settings.theme === 'dark' ? 'border-t border-white/20' : 'border-t border-black/20';

  return (
    <>
      <div
        className="fixed inset-0 z-40"
        onClick={onClose}
      />
      <div className={`absolute bottom-14 left-0 w-80 h-96 shadow-2xl z-50 p-2 flex flex-col ${menuStyle} ${!isClassic && 'rounded-lg'} ${settings.blur && !isClassic ? 'backdrop-blur-xl' : ''}`}>
        <div className="flex-grow overflow-y-auto pr-1">
          {apps.map(app => (
            <div
              key={app.id}
              className={`flex items-center p-2 cursor-pointer ${isClassic ? '' : 'rounded-md'} ${hoverStyle}`}
              onClick={() => {
                onAppClick(app.id);
                onClose();
              }}
            >
              <div className="w-6 h-6 mr-3">{app.icon}</div>
              <span>{app.name}</span>
            </div>
          ))}
        </div>
        <div className={`mt-auto pt-2 ${separatorStyle}`}>
            <div className={`flex items-center p-2 ${isClassic ? '' : 'rounded-md'} cursor-pointer ${hoverStyle}`}>
                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 mr-3"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"></path></svg>
                <span>User</span>
            </div>
        </div>
      </div>
    </>
  );
};

export default StartMenu;