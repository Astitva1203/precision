import { motion } from 'motion/react';
import { SensorData } from '../hooks/useSensors';
import { LocationData } from '../hooks/useLocation';
import { cn } from '../lib/utils';
import { AlertTriangle, MapPin } from 'lucide-react';

interface CompassProps {
  data: SensorData;
  isLocked: boolean;
  location: LocationData | null;
}

export function Compass({ data, isLocked, location }: CompassProps) {
  const heading = data.heading || 0;
  
  const getDirection = (heading: number) => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(((heading %= 360) < 0 ? heading + 360 : heading) / 45) % 8;
    return directions[index];
  };

  const direction = getDirection(heading);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full p-6">
      {!data.isAbsolute && data.hasSensor && (
        <div className="mb-6 flex items-center gap-2 text-amber-600 dark:text-amber-400 bg-amber-100/80 dark:bg-amber-900/40 px-4 py-2 rounded-full text-sm shadow-sm backdrop-blur-md border border-amber-200 dark:border-amber-800/50">
          <AlertTriangle size={16} />
          <span>Using relative heading. Move device in a figure-8 to calibrate.</span>
        </div>
      )}
      
      <div className="relative w-72 h-72 sm:w-80 sm:h-80 md:w-96 md:h-96 flex items-center justify-center">
        {/* Outer Ring */}
        <div className="absolute inset-0 rounded-full border border-white/60 dark:border-slate-700/50 shadow-[0_8px_32px_0_rgba(31,38,135,0.07)] dark:shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] bg-white/30 dark:bg-slate-900/30 backdrop-blur-xl" />
        
        {/* Inner Dial */}
        <motion.div 
          className="absolute inset-4 rounded-full border border-white/80 dark:border-slate-600/50 bg-white/80 dark:bg-slate-950/80 shadow-2xl backdrop-blur-md"
          animate={{ rotate: isLocked ? undefined : -heading }}
          transition={{ type: 'spring', stiffness: 100, damping: 20, mass: 0.5 }}
        >
          {/* Tick Marks */}
          {[...Array(72)].map((_, i) => (
            <div
              key={i}
              className="absolute top-0 left-1/2 -translate-x-1/2 h-full w-0.5 py-2"
              style={{ transform: `rotate(${i * 5}deg)` }}
            >
              <div className={cn(
                "w-full rounded-full",
                i % 18 === 0 ? "h-4 bg-rose-500 dark:bg-rose-600" : 
                i % 9 === 0 ? "h-3 bg-slate-800 dark:bg-slate-300" : 
                "h-2 bg-slate-300 dark:bg-slate-600"
              )} />
            </div>
          ))}

          {/* Cardinal Letters */}
          <div className="absolute inset-8 font-bold text-xl sm:text-2xl">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 text-rose-500 drop-shadow-sm">N</div>
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-slate-800 dark:text-slate-200">S</div>
            <div className="absolute left-0 top-1/2 -translate-y-1/2 text-slate-800 dark:text-slate-200">W</div>
            <div className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-800 dark:text-slate-200">E</div>
          </div>
        </motion.div>

        {/* Center Pointer */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-gradient-to-br from-rose-400 to-rose-600 shadow-lg shadow-rose-500/40 flex items-center justify-center z-10 border-4 border-white/90 dark:border-slate-900/90 backdrop-blur-sm">
          <div className="w-2 h-2 rounded-full bg-white shadow-inner" />
        </div>
        
        {/* Fixed Top Indicator */}
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[16px] border-t-rose-500 z-20 drop-shadow-md" />
      </div>

      <div className="mt-10 flex flex-col items-center">
        <div className="text-6xl font-mono font-light tracking-tighter text-slate-900 dark:text-white flex items-start drop-shadow-sm">
          {Math.round(heading)}
          <span className="text-2xl text-slate-400 mt-2">°</span>
        </div>
        <div className="text-2xl font-semibold text-rose-500 mt-1 tracking-widest drop-shadow-sm">
          {direction}
        </div>
      </div>

      {location && (
        <div className="mt-8 flex flex-col items-center text-xs text-slate-600 dark:text-slate-300 font-mono bg-white/40 dark:bg-slate-800/40 px-5 py-3 rounded-2xl backdrop-blur-xl border border-white/60 dark:border-slate-700/50 shadow-sm">
          <div className="flex items-center gap-1.5 mb-2 text-slate-400 dark:text-slate-500 font-sans font-medium uppercase tracking-wider text-[10px]">
            <MapPin size={12} />
            Location Data
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-left">
            <div className="text-slate-500 dark:text-slate-400">LAT</div>
            <div>{location.lat.toFixed(4)}°</div>
            <div className="text-slate-500 dark:text-slate-400">LNG</div>
            <div>{location.lng.toFixed(4)}°</div>
            {location.altitude !== null && (
              <>
                <div className="text-slate-500 dark:text-slate-400">ALT</div>
                <div>{Math.round(location.altitude)}m</div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
