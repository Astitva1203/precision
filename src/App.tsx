import { useState } from 'react';
import { useSensors } from './hooks/useSensors';
import { useDarkMode } from './hooks/useDarkMode';
import { useLocation } from './hooks/useLocation';
import { Compass } from './components/Compass';
import { SpiritLevel } from './components/SpiritLevel';
import { Compass as CompassIcon, CircleDot, Moon, Sun, Lock, Unlock, AlertTriangle } from 'lucide-react';
import { cn } from './lib/utils';

export default function App() {
  const { data, requestPermission } = useSensors();
  const { isDark, toggle: toggleDarkMode } = useDarkMode();
  const { location } = useLocation();
  const [activeTab, setActiveTab] = useState<'compass' | 'level'>('compass');
  const [isLocked, setIsLocked] = useState(false);

  if (data.permissionGranted === false) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-slate-200 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex items-center justify-center p-6 text-center">
        <div className="max-w-md space-y-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/60 dark:border-slate-700/50 p-8 rounded-3xl shadow-2xl">
          <div className="w-20 h-20 bg-rose-100 dark:bg-rose-900/30 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <CompassIcon className="w-10 h-10 text-rose-500" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Sensor Access Required</h1>
          <p className="text-slate-600 dark:text-slate-400">
            This app requires access to your device's motion and orientation sensors to function as a compass and spirit level.
          </p>
          <button
            onClick={requestPermission}
            className="w-full py-3 px-6 bg-rose-500 hover:bg-rose-600 text-white rounded-xl font-medium transition-colors shadow-lg shadow-rose-500/30"
          >
            Grant Permission
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex flex-col font-sans transition-colors duration-500">
      {/* Header */}
      <header className="flex items-center justify-between p-4 sm:p-6 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-rose-400 to-rose-600 rounded-xl flex items-center justify-center shadow-lg shadow-rose-500/30">
            <CompassIcon className="w-6 h-6 text-white" />
          </div>
          <span className="font-bold text-lg text-slate-900 dark:text-white tracking-tight">Precision</span>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsLocked(!isLocked)}
            className={cn(
              "p-2.5 rounded-full transition-all duration-300 backdrop-blur-md border",
              isLocked 
                ? "bg-rose-100/80 border-rose-200 text-rose-600 dark:bg-rose-900/50 dark:border-rose-800/50 dark:text-rose-400 shadow-inner" 
                : "bg-white/50 border-white/60 text-slate-600 dark:bg-slate-800/50 dark:border-slate-700/50 dark:text-slate-400 hover:bg-white/80 dark:hover:bg-slate-700/50 shadow-sm"
            )}
            aria-label="Lock measurement"
          >
            {isLocked ? <Lock size={20} /> : <Unlock size={20} />}
          </button>
          
          <button
            onClick={toggleDarkMode}
            className="p-2.5 bg-white/50 border border-white/60 dark:bg-slate-800/50 dark:border-slate-700/50 text-slate-600 dark:text-slate-400 rounded-full shadow-sm hover:bg-white/80 dark:hover:bg-slate-700/50 transition-all duration-300 backdrop-blur-md"
            aria-label="Toggle dark mode"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative overflow-hidden flex flex-col">
        {data.permissionGranted === null ? (
          <div className="absolute inset-0 flex items-center justify-center z-20">
            <button
              onClick={requestPermission}
              className="py-3 px-8 bg-rose-500 hover:bg-rose-600 text-white rounded-full font-medium transition-colors shadow-lg shadow-rose-500/30"
            >
              Start Sensors
            </button>
          </div>
        ) : data.hasSensor === false ? (
          <div className="absolute inset-0 flex items-center justify-center z-20 p-6">
            <div className="max-w-sm text-center space-y-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/60 dark:border-slate-700/50 p-8 rounded-3xl shadow-2xl">
              <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">No Sensors Detected</h2>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Your device doesn't seem to have the required motion sensors, or the browser is blocking access.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex-1 relative">
            {activeTab === 'compass' ? (
              <Compass data={data} isLocked={isLocked} location={location} />
            ) : (
              <SpiritLevel data={data} isLocked={isLocked} />
            )}
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="pb-4 sm:pb-6 pt-3 px-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border-t border-white/50 dark:border-slate-700/50 z-10">
        <div className="max-w-md mx-auto flex justify-around">
          <button
            onClick={() => setActiveTab('compass')}
            className={cn(
              "flex flex-col items-center gap-1.5 p-2 transition-all duration-300 rounded-xl px-6",
              activeTab === 'compass' 
                ? "text-rose-500 bg-white/50 dark:bg-slate-800/50 shadow-sm" 
                : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            )}
          >
            <CompassIcon size={24} />
            <span className="text-xs font-semibold tracking-wide">Compass</span>
          </button>
          
          <button
            onClick={() => setActiveTab('level')}
            className={cn(
              "flex flex-col items-center gap-1.5 p-2 transition-all duration-300 rounded-xl px-6",
              activeTab === 'level' 
                ? "text-rose-500 bg-white/50 dark:bg-slate-800/50 shadow-sm" 
                : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            )}
          >
            <CircleDot size={24} />
            <span className="text-xs font-semibold tracking-wide">Level</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
