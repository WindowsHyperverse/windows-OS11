import React from 'react';
import type { AppDefinition, SettingsState } from '../types';

interface StoreProps {
    apps: AppDefinition[];
    installedApps: string[];
    onInstall: (appId: string) => void;
    onOpen: (appId: string) => void;
    settings: SettingsState;
}

const Store: React.FC<StoreProps> = ({ apps, installedApps, onInstall, onOpen, settings }) => {
    const storeApps = apps.filter(app => app.showInStore);
    
    const isDark = settings.theme === 'dark';
    const isClassic = settings.theme === 'classic';

    const bgClass = isClassic ? 'bg-[#C0C0C0]' : isDark ? 'bg-gray-900' : 'bg-gray-100';
    const textClass = isClassic ? 'text-black' : isDark ? 'text-gray-100' : 'text-gray-800';
    
    const headerBgClass = isClassic ? 'bg-[#000080]' : isDark ? 'bg-gray-800' : 'bg-white';
    const headingClass = isClassic ? 'text-white' : isDark ? 'text-white' : 'text-gray-800';
    
    const cardBgClass = isClassic ? 'bg-[#C0C0C0]' : isDark ? 'bg-gray-800' : 'bg-white';
    const subTextClass = isClassic ? 'text-black' : isDark ? 'text-gray-300' : 'text-gray-700';
    const utilityTextClass = isClassic ? 'text-black' : isDark ? 'text-gray-400' : 'text-gray-500';
    
    const classicButton = "px-4 py-2 bg-[#C0C0C0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 active:border-t-gray-800 active:border-l-gray-800 active:border-b-white active:border-r-white text-black text-sm font-semibold";

    const modernInstallButtonClass = isDark 
        ? 'bg-blue-600 text-white hover:bg-blue-700' 
        : 'bg-gray-700 text-white hover:bg-gray-800';
    const modernOpenButtonClass = 'px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm font-semibold';
    
    const installedTextClass = isDark ? 'text-green-400' : 'text-green-600';
    const borderColor = isClassic ? '' : isDark ? 'border-b border-gray-700' : 'border-b';
    const iconColor = isClassic ? 'text-black' : isDark ? 'text-blue-400' : 'text-blue-500';


    return (
        <div className={`w-full h-full ${bgClass} flex flex-col`}>
            <header className={`p-4 ${headerBgClass} ${borderColor}`}>
                <h1 className={`text-2xl font-bold ${headingClass}`}>Microsoft Store</h1>
            </header>
            <main className="flex-grow p-6 overflow-y-auto">
                <h2 className={`text-xl font-semibold mb-4 ${subTextClass}`}>Apps</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {storeApps.map(app => {
                        const isInstalled = installedApps.includes(app.id);
                        return (
                            <div key={app.id} className={`${cardBgClass} p-4 flex flex-col ${isClassic ? 'border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800' : 'rounded-lg shadow'}`}>
                                <div className="flex items-center mb-4">
                                    <div className={`w-12 h-12 ${iconColor} mr-4`}>{app.icon}</div>
                                    <div>
                                        <h3 className={`font-bold text-lg ${textClass}`}>{app.name}</h3>
                                        <p className={`text-sm ${utilityTextClass}`}>Utilities</p>
                                    </div>
                                </div>
                                <div className="mt-auto flex justify-end items-center">
                                    {isInstalled ? (
                                        <>
                                            {!isClassic && <span className={`text-sm ${installedTextClass} mr-2`}>Installed</span>}
                                            <button 
                                                onClick={() => onOpen(app.id)}
                                                className={isClassic ? classicButton : modernOpenButtonClass}
                                            >
                                                Open
                                            </button>
                                        </>
                                    ) : (
                                        <button 
                                            onClick={() => onInstall(app.id)}
                                            className={isClassic ? classicButton : `px-4 py-2 rounded text-sm font-semibold ${modernInstallButtonClass}`}
                                        >
                                            Install
                                        </button>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>
            </main>
        </div>
    );
};

export default Store;