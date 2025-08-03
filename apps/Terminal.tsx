import React, { useState, useEffect, useRef } from 'react';
import type { SettingsState, VFS, VFSFile, VFSNode, VFSDirectory } from '../types';
import { APPS } from '../constants';

interface TerminalProps {
    settings: SettingsState;
    vfs: VFS;
    onSettingsChange: (newSettings: SettingsState) => void;
    openApp: (appId: string) => void;
    onClose: (id: string) => void;
    id: string;
    installedApps: string[];
}

const isDirectory = (node: VFSNode | undefined): node is VFSDirectory => {
    return !!node && node.type === 'directory';
};

const Terminal: React.FC<TerminalProps> = ({ settings, vfs, onSettingsChange, openApp, onClose, id, installedApps }) => {
    const [history, setHistory] = useState<string[]>(['Welcome to Windows OS Terminal!', 'Type "help" to see available commands.']);
    const [command, setCommand] = useState('');
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [commandHistory, setCommandHistory] = useState<string[]>([]);
    const endOfHistoryRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        endOfHistoryRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [history]);

    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    const appMap = new Map(APPS.map(app => [app.id, app]));

    const processCommand = (cmdStr: string) => {
        const newHistory = [...history, `$ ${cmdStr}`];
        const [cmd, ...args] = cmdStr.split(' ');
        let output = '';

        switch (cmd.toLowerCase()) {
            case 'help':
                output = [
                    'Available commands:',
                    '  help             - Show this help message',
                    '  ls               - List files in the current directory',
                    '  cat [filename]   - Display metadata for a file',
                    '  echo [message]   - Display a message',
                    '  date             - Display the current date and time',
                    '  theme [light|dark|classic] - Change system theme',
                    '  open [appId]     - Open an application',
                    '  neofetch         - Show system information',
                    '  clear / cls      - Clear the terminal screen',
                    '  exit             - Close the terminal',
                ].join('\n');
                break;
            case 'ls':
                const root = vfs['C:'];
                if (isDirectory(root)) {
                    if(root.children.length === 0) {
                        output = 'Directory is empty.';
                    } else {
                        output = root.children.map(id => vfs[id]?.name).join('\n');
                    }
                } else {
                    output = 'Error: Cannot find root directory.';
                }
                break;
            case 'cat':
                const fileName = args.join(' ');
                const rootDir = vfs['C:'];
                let fileFound: VFSFile | undefined;

                if (isDirectory(rootDir)) {
                    const fileId = rootDir.children.find(id => vfs[id]?.name === fileName);
                    const file = fileId ? vfs[fileId] : undefined;
                    if(file && file.type !== 'directory') {
                        fileFound = file as VFSFile;
                    }
                }
                
                if (fileFound) {
                    output = `File: ${fileFound.name}\nType: ${fileFound.type}\nSize: ${fileFound.size} bytes`;
                } else {
                    output = `cat: ${fileName}: No such file or directory`;
                }
                break;
            case 'echo':
                output = args.join(' ');
                break;
            case 'date':
                output = new Date().toString();
                break;
            case 'theme':
                const theme = args[0] as SettingsState['theme'];
                if (['light', 'dark', 'classic'].includes(theme)) {
                    onSettingsChange({ ...settings, theme });
                    output = `Theme changed to ${theme}`;
                } else {
                    output = 'Usage: theme [light|dark|classic]';
                }
                break;
            case 'open':
                const appId = args[0];
                if (appMap.has(appId) && installedApps.includes(appId)) {
                    openApp(appId);
                    output = `Opening ${appMap.get(appId)?.name}...`;
                } else {
                    output = `Error: App with id "${appId}" not found or not installed.`;
                }
                break;
            case 'neofetch':
                const osLogo = [
                    '████████  ████████',
                    '████████  ████████',
                    '████████  ████████',
                    '████████  ████████',
                    '',
                    '████████  ████████',
                    '████████  ████████',
                    '████████  ████████',
                    '████████  ████████',
                ].join('\n');
                
                const sysInfo = [
                    `User @ Windows OS`,
                    `-----------------`,
                    `OS: Windows OS Alpha`,
                    `Version: 158672662`,
                    `Theme: ${settings.theme}`,
                    `Wallpaper: ${settings.wallpaper.split('/').pop()?.split('?')[0] || settings.wallpaper}`,
                    `Blur: ${settings.blur ? 'on' : 'off'}`,
                    `Rainbow: ${settings.rainbow ? 'on' : 'off'}`,
                    `Installed Apps: ${installedApps.length}`,
                ].join('\n');
                
                const logoLines = osLogo.split('\n');
                const infoLines = sysInfo.split('\n');
                const combined = [];
                const maxLines = Math.max(logoLines.length, infoLines.length);
                for(let i=0; i < maxLines; i++) {
                    const logoLine = logoLines[i] || '';
                    const infoLine = infoLines[i] || '';
                    combined.push(`${logoLine.padEnd(20)} ${infoLine}`);
                }
                output = combined.join('\n');
                break;
            case 'clear':
            case 'cls':
                setHistory([]);
                return;
            case 'exit':
                onClose(id);
                return;
            case '':
                 break;
            default:
                output = `${cmd}: command not found`;
                break;
        }

        setHistory([...newHistory, output].filter(Boolean));
    };

    const handleCommandSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (command.trim() !== '') {
            setCommandHistory(prev => [...prev, command]);
        }
        processCommand(command);
        setCommand('');
        setHistoryIndex(-1);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            const newIndex = Math.min(commandHistory.length - 1, historyIndex + 1);
            if (newIndex >= 0) {
                setHistoryIndex(newIndex);
                setCommand(commandHistory[commandHistory.length - 1 - newIndex]);
            }
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            const newIndex = Math.max(-1, historyIndex - 1);
            setHistoryIndex(newIndex);
            if (newIndex >= 0) {
                setCommand(commandHistory[commandHistory.length - 1 - newIndex]);
            } else {
                setCommand('');
            }
        }
    };

    return (
        <div 
            className="w-full h-full bg-black text-white font-mono text-sm p-2 flex flex-col"
            onClick={() => inputRef.current?.focus()}
        >
            <div className="flex-grow overflow-y-auto whitespace-pre-wrap">
                {history.join('\n')}
                <div ref={endOfHistoryRef} />
            </div>
            <form onSubmit={handleCommandSubmit} className="flex">
                <span className="text-green-400 mr-2">$</span>
                <input
                    ref={inputRef}
                    type="text"
                    value={command}
                    onChange={(e) => setCommand(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="bg-transparent border-none outline-none w-full text-white"
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck="false"
                />
            </form>
        </div>
    );
};

export default Terminal;