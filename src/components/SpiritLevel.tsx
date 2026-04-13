import { motion } from 'motion/react';
import { SensorData } from '../hooks/useSensors';
import { cn } from '../lib/utils';
import { useEffect, useState } from 'react';

interface SpiritLevelProps {
  data: SensorData;
  isLocked: boolean;
}

export function SpiritLevel({ data, isLocked }: SpiritLevelProps) {
  const [lockedBeta, setLockedBeta] = useState<number | null>(null);
  const [lockedGamma, setLockedGamma] = useState<number | null>(null);

  useEffect(() => {
    if (isLocked) {
      if (lockedBeta === null) setLockedBeta(data.beta);
      if (lockedGamma === null) setLockedGamma(data.gamma);
    } else {
      setLockedBeta(null);
      setLockedGamma(null);
    }
  }, [isLocked, data.beta, data.gamma]);

  const beta = isLocked && lockedBeta !== null ? lockedBeta : (data.beta || 0);
  const gamma = isLocked && lockedGamma !== null ? lockedGamma : (data.gamma || 0);

  // Determine orientation mode
  // If beta is close to 90 or -90, device is vertical (portrait)
  // If gamma is close to 90 or -90, device is vertical (landscape)
  // Otherwise, device is flat
  const isVertical = Math.abs(beta) > 45 || Math.abs(gamma) > 45;

  // Calculate perfect level
  const isPerfectLevel = isVertical 
    ? (Math.abs(beta) > 45 ? Math.abs(gamma) < 1 : Math.abs(beta) < 1)
    : (Math.abs(beta) < 1 && Math.abs(gamma) < 1);

  // Vibrate when perfect level is reached
  useEffect(() => {
    if (isPerfectLevel && !isLocked && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(50);
    }
  }, [isPerfectLevel, isLocked]);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full p-6">
      <div className="relative flex items-center justify-center w-full max-w-md aspect-square">
        {isVertical ? (
          <VerticalLevel beta={beta} gamma={gamma} isPerfect={isPerfectLevel} />
        ) : (
          <HorizontalLevel beta={beta} gamma={gamma} isPerfect={isPerfectLevel} />
        )}
      </div>

      <div className="mt-12 flex gap-8 text-center bg-white/40 dark:bg-slate-800/40 px-8 py-4 rounded-3xl backdrop-blur-xl border border-white/60 dark:border-slate-700/50 shadow-sm">
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-widest mb-1">Pitch</div>
          <div className="text-3xl font-mono font-light text-slate-900 dark:text-white drop-shadow-sm">
            {Math.abs(beta).toFixed(1)}°
          </div>
        </div>
        <div className="w-px bg-slate-300 dark:bg-slate-700 mx-2" />
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-widest mb-1">Roll</div>
          <div className="text-3xl font-mono font-light text-slate-900 dark:text-white drop-shadow-sm">
            {Math.abs(gamma).toFixed(1)}°
          </div>
        </div>
      </div>
    </div>
  );
}

function HorizontalLevel({ beta, gamma, isPerfect }: { beta: number, gamma: number, isPerfect: boolean }) {
  // Map beta (-90 to 90) and gamma (-90 to 90) to x, y coordinates
  // Limit to a circle
  const maxRadius = 100;
  
  // Scale factor: 45 degrees = edge of circle
  // Bubble moves opposite to tilt direction
  let x = (-gamma / 45) * maxRadius;
  let y = (-beta / 45) * maxRadius;

  // Constrain to circle
  const distance = Math.sqrt(x * x + y * y);
  if (distance > maxRadius) {
    x = (x / distance) * maxRadius;
    y = (y / distance) * maxRadius;
  }

  return (
    <div className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-full border border-white/60 dark:border-slate-700/50 bg-white/30 dark:bg-slate-900/30 backdrop-blur-xl shadow-[inset_0_0_40px_rgba(0,0,0,0.05)] dark:shadow-[inset_0_0_40px_rgba(0,0,0,0.4)] flex items-center justify-center">
      {/* Target Rings */}
      <div className="absolute inset-4 rounded-full border border-slate-300/50 dark:border-slate-600/50" />
      <div className="absolute inset-16 rounded-full border border-slate-400/50 dark:border-slate-500/50" />
      <div className={cn(
        "absolute w-12 h-12 rounded-full border-2 transition-colors duration-300 shadow-sm",
        isPerfect ? "border-emerald-500 shadow-emerald-500/20" : "border-slate-500/50 dark:border-slate-400/50"
      )} />
      
      {/* Crosshairs */}
      <div className="absolute w-full h-[1px] bg-slate-300/50 dark:bg-slate-600/50" />
      <div className="absolute h-full w-[1px] bg-slate-300/50 dark:bg-slate-600/50" />

      {/* Bubble */}
      <motion.div
        className={cn(
          "absolute w-16 h-16 rounded-full shadow-xl backdrop-blur-md border border-white/40",
          isPerfect 
            ? "bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-emerald-500/50" 
            : "bg-gradient-to-br from-rose-400 to-rose-600 shadow-rose-500/50"
        )}
        animate={{ x, y }}
        transition={{ type: 'spring', stiffness: 200, damping: 20, mass: 0.5 }}
      >
        <div className="absolute top-2 left-2 w-5 h-5 rounded-full bg-white/50 blur-[2px]" />
        <div className="absolute bottom-2 right-2 w-3 h-3 rounded-full bg-black/10 blur-[1px]" />
      </motion.div>
    </div>
  );
}

function VerticalLevel({ beta, gamma, isPerfect }: { beta: number, gamma: number, isPerfect: boolean }) {
  // Determine which axis is vertical
  const isPortrait = Math.abs(beta) > 45;
  
  // In portrait, we measure left/right tilt (gamma)
  // In landscape, we measure forward/backward tilt (beta)
  // Wait, if landscape, gamma is ~90, so beta is the left/right tilt relative to the user
  const angle = isPortrait ? gamma : beta;
  
  // Map angle (-90 to 90) to position
  // 0 degrees = center
  const maxDistance = 120;
  // Bubble moves opposite to tilt
  let position = (-angle / 45) * maxDistance;
  
  if (position > maxDistance) position = maxDistance;
  if (position < -maxDistance) position = -maxDistance;

  // For the UI, we'll rotate the tube based on orientation so it always looks horizontal to the user
  const rotation = isPortrait ? 0 : 90;

  return (
    <motion.div 
      className="relative w-80 h-24 sm:w-96 rounded-full border border-white/60 dark:border-slate-700/50 bg-white/30 dark:bg-slate-900/30 backdrop-blur-xl shadow-[inset_0_0_40px_rgba(0,0,0,0.05)] dark:shadow-[inset_0_0_40px_rgba(0,0,0,0.4)] flex items-center justify-center overflow-hidden"
      animate={{ rotate: rotation }}
      transition={{ type: 'spring', stiffness: 100, damping: 20 }}
    >
      {/* Target Lines */}
      <div className="absolute h-full w-12 border-x-2 border-slate-400/50 dark:border-slate-500/50 z-10" />
      <div className={cn(
        "absolute h-full w-2 transition-colors duration-300 z-10 shadow-sm",
        isPerfect ? "bg-emerald-500/50 shadow-emerald-500/20" : "bg-transparent"
      )} />

      {/* Liquid Background */}
      <div className="absolute inset-0 bg-slate-200/30 dark:bg-slate-800/30" />

      {/* Bubble */}
      <motion.div
        className={cn(
          "absolute w-16 h-16 rounded-full shadow-xl backdrop-blur-md border border-white/40 z-20",
          isPerfect 
            ? "bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-emerald-500/50" 
            : "bg-gradient-to-br from-rose-400 to-rose-600 shadow-rose-500/50"
        )}
        animate={{ x: position }}
        transition={{ type: 'spring', stiffness: 200, damping: 20, mass: 0.5 }}
      >
        <div className="absolute top-2 left-2 w-5 h-5 rounded-full bg-white/50 blur-[2px]" />
        <div className="absolute bottom-2 right-2 w-3 h-3 rounded-full bg-black/10 blur-[1px]" />
      </motion.div>
    </motion.div>
  );
}
