import React, { useState, useRef, useEffect } from 'react';
import type { SettingsState, VFSFile } from '../types';
import ContextMenu from '../components/ContextMenu';

interface NotepadProps {
    settings: SettingsState;
    file?: VFSFile;
    onSaveAs: (content: string, file?: VFSFile) => void;
}

const Notepad: React.FC<NotepadProps> = ({ settings, file, onSaveAs }) => {
  const isClassic = settings.theme === 'classic';
  const [content, setContent] = useState('Hello, world!');
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileMenuRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
      if (file?.content) {
          try {
              // Handle potential UTF-8 characters in content
              const base64 = file.content.split(',')[1];
              const text = decodeURIComponent(escape(atob(base64)));
              setContent(text);
          } catch (e) {
              try { // Fallback for non-UTF8 encoded content
                  const base64 = file.content.split(',')[1];
                  setContent(atob(base64));
              } catch (err) {
                  setContent('Error: Could not read file content.');
                  console.error(err);
              }
          }
      }
  }, [file]);

  const handleSave = () => {
    onSaveAs(content, file);
    setMenuOpen(false);
  };
  
  const handleOpen = () => {
    fileInputRef.current?.click();
    setMenuOpen(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        setContent(event.target?.result as string);
    };
    reader.readAsText(selectedFile);
    if(e.target) e.target.value = "";
  };

  const handleFileMenuClick = () => {
      if (fileMenuRef.current) {
          const rect = fileMenuRef.current.getBoundingClientRect();
          setMenuPosition({ x: rect.left, y: rect.bottom });
          setMenuOpen(prev => !prev);
      }
  };
  
  const menuItems = [
      { label: 'Open...', action: handleOpen },
      { label: 'Save As...', action: handleSave },
  ];

  const toolbarStyle = isClassic
    ? "flex-shrink-0 bg-[#C0C0C0] p-1 text-black text-sm"
    : "flex-shrink-0 bg-gray-100 p-1 border-b border-gray-300 text-sm";
  
  const menuTextStyle = `px-2 cursor-pointer ${isClassic ? 'hover:bg-[#000080] hover:text-white' : 'hover:bg-gray-200'}`;

  return (
    <div className={`w-full h-full bg-white flex flex-col font-sans ${isClassic ? '' : 'modern-notepad'}`} onClick={() => setMenuOpen(false)}>
      <div className={toolbarStyle}>
        <span ref={fileMenuRef} className={menuTextStyle} onClick={(e) => { e.stopPropagation(); handleFileMenuClick(); }}>File</span>
        <span className={menuTextStyle}>Edit</span>
        <span className={menuTextStyle}>Format</span>
        <span className={menuTextStyle}>View</span>
        <span className={menuTextStyle}>Help</span>
      </div>
      <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".txt,text/plain" className="hidden" />
      {menuOpen && <ContextMenu x={menuPosition.x} y={menuPosition.y} items={menuItems} theme={settings.theme}/>}
      <textarea
        className={`flex-grow w-full h-full p-2 outline-none resize-none font-mono text-sm ${isClassic ? 'border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white' : ''}`}
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
    </div>
  );
};

export default Notepad;
