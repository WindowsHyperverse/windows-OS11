
import React from 'react';

const FolderIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-yellow-500 w-10 h-10">
    <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"></path>
  </svg>
);

const DriveIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500 w-10 h-10">
        <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
        <path d="M2 17l10 5 10-5"></path>
        <path d="M2 12l10 5 10-5"></path>
    </svg>
);

const MyComputer: React.FC = () => {
    const items = [
        { name: 'Local Disk (C:)', icon: <DriveIcon /> },
        { name: 'Documents', icon: <FolderIcon /> },
        { name: 'Downloads', icon: <FolderIcon /> },
        { name: 'Pictures', icon: <FolderIcon /> },
        { name: 'Music', icon: <FolderIcon /> },
    ];

  return (
    <div className="w-full h-full bg-white p-4">
        <h1 className="text-lg font-semibold mb-4">This PC</h1>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
            {items.map(item => (
                <div key={item.name} className="flex flex-col items-center justify-center p-2 rounded hover:bg-blue-100 cursor-pointer">
                    {item.icon}
                    <span className="text-xs text-center mt-1">{item.name}</span>
                </div>
            ))}
        </div>
    </div>
  );
};

export default MyComputer;
