import React, { useState, useEffect } from 'react';
import type { SettingsState } from '../types';

interface ClockProps {
  settings: SettingsState;
}

const Clock: React.FC<ClockProps> = ({ settings }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timerId = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timerId);
  }, []);

  const isClassic = settings.theme === 'classic';
  const textColor = isClassic ? 'text-black' : settings.theme === 'dark' ? 'text-white' : 'text-black';
  const shadowClass = !isClassic && settings.textShadow ? 'shadow-black [text-shadow:1px_1px_1px_var(--tw-shadow-color)]' : '';


  return (
    <div className={`${textColor} text-xs text-center px-2 ${shadowClass}`}>
      <div>{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
      <div>{time.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</div>
    </div>
  );
};

export default Clock;