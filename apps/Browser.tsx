import React, { useState } from 'react';
import type { SettingsState } from '../types';

interface BrowserProps {
    settings: SettingsState;
}

const Browser: React.FC<BrowserProps> = ({ settings }) => {
  const [url, setUrl] = useState('https://www.google.com/webhp?igu=1');
  const [inputValue, setInputValue] = useState('https://www.google.com');

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      let finalUrl = inputValue;
      if (!/^https?:\/\//i.test(finalUrl)) {
        finalUrl = 'https://' + finalUrl;
      }
      setUrl(finalUrl);
    }
  };
  
  const isClassic = settings.theme === 'classic';
  const classicButton = "w-6 h-6 bg-[#C0C0C0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 active:border-t-gray-800 active:border-l-gray-800 active:border-b-white active:border-r-white text-black text-sm";


  return (
    <div className={`w-full h-full flex flex-col ${isClassic ? 'bg-[#C0C0C0]' : 'bg-white'}`}>
      <div className={`flex items-center p-1 ${isClassic ? 'bg-[#C0C0C0]' : 'bg-gray-100 border-b border-gray-300'}`}>
        <div className="flex space-x-1">
          <button className={isClassic ? classicButton : "w-6 h-6 rounded-full bg-gray-200 hover:bg-gray-300 text-sm"}>&#x2190;</button>
          <button className={isClassic ? classicButton : "w-6 h-6 rounded-full bg-gray-200 hover:bg-gray-300 text-sm"}>&#x2192;</button>
          <button className={isClassic ? classicButton : "w-6 h-6 rounded-full bg-gray-200 hover:bg-gray-300 text-sm"}>&#x21BB;</button>
        </div>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          className={`flex-grow mx-2 px-2 py-1 text-sm ${isClassic ? 'bg-white border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white' : 'rounded bg-white border border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500'}`}
        />
      </div>
      <iframe src={url} className="w-full h-full border-none" title="Browser" sandbox="allow-scripts allow-forms allow-same-origin" />
    </div>
  );
};

export default Browser;