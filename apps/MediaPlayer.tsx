import React from 'react';
import type { VFSFile } from '../types';

interface MediaPlayerProps {
  file: VFSFile;
}

const MediaPlayer: React.FC<MediaPlayerProps> = ({ file }) => {
  const renderContent = () => {
    if (file.type.startsWith('image/')) {
      return <img src={file.content} alt={file.name} className="max-w-full max-h-full object-contain" />;
    }
    if (file.type.startsWith('video/')) {
      return <video src={file.content} controls className="w-full h-full" />;
    }
    if (file.type.startsWith('audio/')) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-white p-4">
             <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polygon points="10 8 16 12 10 16 10 8"></polygon></svg>
            <p className="mt-4 text-lg">{file.name}</p>
            <audio src={file.content} controls className="w-full mt-4" />
        </div>
      );
    }
    if (file.type === 'application/pdf') {
      return <iframe src={file.content} title={file.name} className="w-full h-full border-none" />;
    }
    return <p className="text-white p-4">Unsupported file type: {file.type}</p>;
  };

  return (
    <div className="w-full h-full bg-gray-800 flex items-center justify-center">
      {renderContent()}
    </div>
  );
};

export default MediaPlayer;
