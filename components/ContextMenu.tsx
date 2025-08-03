import React from 'react';
import type { SettingsState } from '../types';

interface MenuItem {
    label: string;
    action: () => void;
}

interface ContextMenuProps {
    x: number;
    y: number;
    items: MenuItem[];
    theme: SettingsState['theme'];
}

const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, items, theme }) => {
    const style: React.CSSProperties = {
        top: y,
        left: x,
    };
    
    const isDark = theme === 'dark';
    const isClassic = theme === 'classic';

    const menuClass = isClassic 
      ? 'bg-[#C0C0C0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800'
      : isDark ? 'bg-gray-800 border-gray-600 rounded-md' : 'bg-white border-gray-300 rounded-md';
    
    const itemClass = isClassic
      ? 'text-black hover:bg-[#000080] hover:text-white'
      : isDark ? 'text-gray-200 hover:bg-blue-600' : 'text-gray-800 hover:bg-blue-500 hover:text-white';


    return (
        <div 
            className={`fixed border shadow-lg z-50 py-1 ${menuClass}`}
            style={style}
            onClick={(e) => e.stopPropagation()}
        >
            {items.map((item, index) => (
                <div
                    key={index}
                    className={`px-4 py-1 text-sm cursor-pointer ${itemClass}`}
                    onClick={(e) => {
                        e.stopPropagation();
                        item.action();
                    }}
                >
                    {item.label}
                </div>
            ))}
        </div>
    );
};

export default ContextMenu;