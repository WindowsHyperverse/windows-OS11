import React from 'react';
import type { SettingsState } from '../types';

interface WinverProps {
    onClose: (id: string) => void;
    id: string;
    settings: SettingsState;
}

const Winver: React.FC<WinverProps> = ({ onClose, id, settings }) => {
    const isClassic = settings.theme === 'classic';

    const WindowsLogo = () => (
        <svg viewBox="0 0 102 102" fill="#0078D4" width="80" height="80">
            <path d="M0 0 H 48 V 48 H 0 Z M 54 0 H 102 V 48 H 54 Z M 0 54 H 48 V 102 H 0 Z M 54 54 H 102 V 102 H 54 Z"></path>
        </svg>
    );
    
    const classicButton = 'px-6 py-1 bg-[#C0C0C0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 active:border-t-gray-800 active:border-l-gray-800 active:border-b-white active:border-r-white text-black';

    return (
        <div className={`w-full h-full flex flex-col p-6 ${isClassic ? 'bg-[#C0C0C0] text-black' : 'bg-gray-100 text-gray-800'}`}>
            <h1 className="text-xl font-semibold mb-6">About Windows</h1>
            <div className="flex items-center space-x-6">
                <WindowsLogo />
                <div>
                    <h2 className="text-lg">Windows OS</h2>
                    <p className="text-sm">Version 158672662 Alpha</p>
                    <p className="text-sm mt-2">© Windows OS Project. All rights reserved.</p>
                </div>
            </div>
            <div className="mt-6 text-sm">
                <p>This operating system simulation is built using React, TypeScript, and Tailwind CSS.</p>
                <p className="mt-2">This version of Windows OS is inspired by Windows 11.</p>
            </div>
            <div className="mt-auto flex justify-end">
                <button 
                    onClick={() => onClose(id)}
                    className={isClassic ? classicButton : "px-6 py-1 bg-gray-200 border border-gray-400 rounded hover:bg-gray-300"}
                >
                    OK
                </button>
            </div>
        </div>
    );
};

export default Winver;