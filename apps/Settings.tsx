import React from 'react';
import type { SettingsState } from '../types';

interface SettingsProps {
    settings: SettingsState;
    onSettingsChange: (newSettings: SettingsState) => void;
}

const wallpapers = [
    { name: 'Default', url: 'https://images.unsplash.com/photo-1505423193794-53907a974594?q=80&w=1920&h=1080'},
    { name: 'Mountain Vista', url: 'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?q=80&w=1920&h=1080'},
    { name: 'Abstract Waves', url: 'https://images.unsplash.com/photo-1525124568695-c4c609191580?q=80&w=1920&h=1080'},
    { name: 'Live Wallpaper', url: 'live' },
    { name: 'Classic Teal', url: '#008080' },
];

const Settings: React.FC<SettingsProps> = ({ settings, onSettingsChange }) => {

    const handleSettingChange = <K extends keyof SettingsState>(key: K, value: SettingsState[K]) => {
        onSettingsChange({ ...settings, [key]: value });
    };
    
    const isDark = settings.theme === 'dark';
    const isClassic = settings.theme === 'classic';

    const bgClass = isClassic ? 'bg-[#C0C0C0]' : isDark ? 'bg-gray-800' : 'bg-gray-100';
    const textClass = isClassic ? 'text-black' : isDark ? 'text-white' : 'text-black';
    const sectionBgClass = isClassic ? 'bg-[#C0C0C0]' : isDark ? 'bg-gray-700' : 'bg-white';
    const inputBgClass = isClassic ? 'bg-white border-gray-800' : isDark ? 'bg-gray-600 border-gray-500' : 'bg-gray-200 border-gray-300';
    const disabledTextClass = isClassic ? 'text-gray-600' : 'text-gray-400';

    return (
        <div className={`w-full h-full ${bgClass} ${textClass} p-6 overflow-y-auto`}>
            <h1 className="text-2xl font-bold mb-6">Settings</h1>

            <div className={`p-4 ${isClassic ? '' : 'rounded-lg'} ${sectionBgClass} mb-6`}>
                <h2 className="text-lg font-semibold mb-3">Theme</h2>
                <div className="flex items-center space-x-4">
                    <label className="flex items-center cursor-pointer">
                        <input type="radio" name="theme" value="light" checked={settings.theme === 'light'} onChange={() => handleSettingChange('theme', 'light')} className="form-radio h-4 w-4 text-blue-600" />
                        <span className="ml-2">Light</span>
                    </label>
                    <label className="flex items-center cursor-pointer">
                        <input type="radio" name="theme" value="dark" checked={settings.theme === 'dark'} onChange={() => handleSettingChange('theme', 'dark')} className="form-radio h-4 w-4 text-blue-600" />
                        <span className="ml-2">Dark</span>
                    </label>
                     <label className="flex items-center cursor-pointer">
                        <input type="radio" name="theme" value="classic" checked={settings.theme === 'classic'} onChange={() => handleSettingChange('theme', 'classic')} className="form-radio h-4 w-4 text-blue-600" />
                        <span className="ml-2">Classic</span>
                    </label>
                </div>
            </div>

            <div className={`p-4 ${isClassic ? '' : 'rounded-lg'} ${sectionBgClass} mb-6`}>
                <h2 className="text-lg font-semibold mb-3">Effects {isClassic && <span className="text-sm font-normal">(Disabled in Classic theme)</span>}</h2>
                <div className="flex flex-col space-y-3">
                    <label className={`flex items-center justify-between ${isClassic ? 'cursor-default' : 'cursor-pointer'}`}>
                        <span className={isClassic ? disabledTextClass : ''}>UI Blur</span>
                         <div className="relative">
                            <input type="checkbox" className="sr-only" disabled={isClassic} checked={settings.blur && !isClassic} onChange={e => handleSettingChange('blur', e.target.checked)} />
                            <div className={`block w-10 h-6 rounded-full ${settings.blur && !isClassic ? 'bg-blue-600' : 'bg-gray-500'}`}></div>
                            <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${settings.blur && !isClassic ? 'translate-x-full' : ''}`}></div>
                        </div>
                    </label>
                     <label className={`flex items-center justify-between ${isClassic ? 'cursor-default' : 'cursor-pointer'}`}>
                        <span className={isClassic ? disabledTextClass : ''}>Rainbow Accent</span>
                         <div className="relative">
                            <input type="checkbox" className="sr-only" disabled={isClassic} checked={settings.rainbow && !isClassic} onChange={e => handleSettingChange('rainbow', e.target.checked)} />
                            <div className={`block w-10 h-6 rounded-full ${settings.rainbow && !isClassic ? 'bg-blue-600' : 'bg-gray-500'}`}></div>
                            <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${settings.rainbow && !isClassic ? 'translate-x-full' : ''}`}></div>
                        </div>
                    </label>
                    <label className={`flex items-center justify-between ${isClassic ? 'cursor-default' : 'cursor-pointer'}`}>
                        <span className={isClassic ? disabledTextClass : ''}>Text Shadow</span>
                         <div className="relative">
                            <input type="checkbox" className="sr-only" disabled={isClassic} checked={settings.textShadow && !isClassic} onChange={e => handleSettingChange('textShadow', e.target.checked)} />
                            <div className={`block w-10 h-6 rounded-full ${settings.textShadow && !isClassic ? 'bg-blue-600' : 'bg-gray-500'}`}></div>
                            <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${settings.textShadow && !isClassic ? 'translate-x-full' : ''}`}></div>
                        </div>
                    </label>
                </div>
            </div>
            
            <div className={`p-4 ${isClassic ? '' : 'rounded-lg'} ${sectionBgClass}`}>
                 <h2 className="text-lg font-semibold mb-3">Wallpaper</h2>
                 <select 
                    value={settings.wallpaper}
                    onChange={e => handleSettingChange('wallpaper', e.target.value)}
                    className={`w-full p-2 border ${inputBgClass} ${isClassic ? '' : 'rounded'}`}
                >
                     {wallpapers.map(wp => (
                        <option key={wp.url} value={wp.url}>{wp.name}</option>
                     ))}
                 </select>
            </div>

        </div>
    );
};

export default Settings;