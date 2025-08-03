import React, { useState, useEffect, useRef } from 'react';
import { SettingsState } from '../types';

interface WindowProps {
  id: string;
  title: string;
  icon: React.ReactNode;
  initialPosition: { x: number; y: number };
  initialSize: { width: number; height: number };
  isMaximized: boolean;
  isMinimized: boolean;
  zIndex: number;
  isActive: boolean;
  children: React.ReactNode;
  onClose: (id: string) => void;
  onMinimize: (id: string) => void;
  onMaximize: (id: string) => void;
  onFocus: (id: string) => void;
  onPositionChange: (id: string, pos: { x: number, y: number }) => void;
  settings: SettingsState;
}

const Window: React.FC<WindowProps> = ({
  id,
  title,
  icon,
  initialPosition,
  initialSize,
  isMaximized,
  isMinimized,
  zIndex,
  isActive,
  children,
  onClose,
  onMinimize,
  onMaximize,
  onFocus,
  onPositionChange,
  settings,
}) => {
  const [position, setPosition] = useState(initialPosition);
  const [size, setSize] = useState(initialSize);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({ x: 0, y: 0 });
  const windowRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isMaximized) return;
    onFocus(id);
    setIsDragging(true);
    dragRef.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || isMaximized) return;
      const newX = e.clientX - dragRef.current.x;
      const newY = e.clientY - dragRef.current.y;
      setPosition({ x: newX, y: newY });
    };

    const handleMouseUp = () => {
        if(isDragging) {
            setIsDragging(false);
            onPositionChange(id, position);
        }
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isMaximized, id, onPositionChange, position]);


  let windowStyle: React.CSSProperties = isMaximized ? {
      top: 0,
      left: 0,
      width: '100vw',
      height: 'calc(100vh - 3rem)', // Full height minus taskbar
      zIndex,
  } : {
      top: `${position.y}px`,
      left: `${position.x}px`,
      width: `${size.width}px`,
      height: `${size.height}px`,
      zIndex,
  };

  if (isMinimized) {
    windowStyle.display = 'none';
  }

  const isDark = settings.theme === 'dark';
  const isClassic = settings.theme === 'classic';

  const windowBg = isClassic ? 'bg-[#C0C0C0]' : isDark ? 'bg-gray-800' : 'bg-gray-200';
  const titleBarBg = isClassic
    ? (isActive ? 'bg-[#000080]' : 'bg-[#808080]')
    : (isActive ? (isDark ? 'bg-gray-700' : 'bg-gray-600') : (isDark ? 'bg-gray-900' : 'bg-gray-500'));
  const titleBarText = 'text-white';
  
  const borderColor = isClassic 
    ? 'border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800'
    : isActive ? (settings.rainbow ? '' : 'border-blue-500') : (isDark ? 'border-gray-700' : 'border-gray-400');
  
  const borderAnimation = isActive && settings.rainbow && !isClassic ? 'rainbow-border-animation' : '';
  const classicControlButton = "w-5 h-5 bg-[#C0C0C0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 flex items-center justify-center text-black font-bold text-xs";
  
  return (
    <div
      ref={windowRef}
      className={`absolute flex flex-col shadow-2xl overflow-hidden ${isClassic ? borderColor : `rounded-lg border-2 ${borderColor}`} ${windowBg} ${borderAnimation} transition-colors duration-100 ease-in-out`}
      style={windowStyle}
      onMouseDown={() => onFocus(id)}
      onContextMenu={(e) => e.stopPropagation()}
    >
      <div
        className={`flex items-center justify-between h-8 pl-2 pr-1 ${titleBarBg} ${titleBarText} ${!isMaximized && 'cursor-grab'}`}
        onMouseDown={handleMouseDown}
        onDoubleClick={() => onMaximize(id)}
      >
        <div className="flex items-center space-x-2">
            <div className="w-4 h-4">{icon}</div>
            <span className="text-sm font-semibold select-none">{title}</span>
        </div>
        <div className={`flex items-center ${isClassic ? 'space-x-1' : 'space-x-1'}`}>
          <button onClick={() => onMinimize(id)} className={isClassic ? classicControlButton : "w-6 h-6 rounded hover:bg-white/20 flex items-center justify-center"}>_</button>
          <button onClick={() => onMaximize(id)} className={isClassic ? classicControlButton : "w-6 h-6 rounded hover:bg-white/20 flex items-center justify-center text-lg"}>□</button>
          <button onClick={() => onClose(id)} className={isClassic ? classicControlButton : "w-6 h-6 rounded hover:bg-red-500 flex items-center justify-center font-bold"}>×</button>
        </div>
      </div>
      <div className="flex-grow overflow-auto">
        {children}
      </div>
    </div>
  );
};

export default Window;