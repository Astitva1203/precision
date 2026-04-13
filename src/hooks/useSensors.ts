import { useState, useEffect, useCallback, useRef } from 'react';

export interface SensorData {
  heading: number | null;
  beta: number | null;
  gamma: number | null;
  isAbsolute: boolean;
  permissionGranted: boolean | null;
  hasSensor: boolean | null;
}

export function useSensors() {
  const [data, setData] = useState<SensorData>({
    heading: null,
    beta: null,
    gamma: null,
    isAbsolute: false,
    permissionGranted: null,
    hasSensor: null,
  });

  const hasReceivedData = useRef(false);

  const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
    hasReceivedData.current = true;
    let heading = null;
    let isAbsolute = event.absolute;

    // iOS webkitCompassHeading
    if (typeof (event as any).webkitCompassHeading === 'number') {
      heading = (event as any).webkitCompassHeading;
      isAbsolute = true;
    } else if (event.alpha !== null) {
      // Android alpha (relative unless deviceorientationabsolute is used)
      // We calculate heading assuming alpha is relative to north if absolute
      heading = 360 - event.alpha;
    }

    setData(prev => ({
      ...prev,
      heading: heading !== null ? heading : prev.heading,
      beta: event.beta,
      gamma: event.gamma,
      isAbsolute: isAbsolute || prev.isAbsolute,
      hasSensor: true,
    }));
  }, []);

  const handleAbsoluteOrientation = useCallback((event: DeviceOrientationEvent) => {
    hasReceivedData.current = true;
    let heading = null;
    if (event.alpha !== null) {
      heading = 360 - event.alpha;
    }
    
    setData(prev => ({
      ...prev,
      heading: heading !== null ? heading : prev.heading,
      beta: event.beta,
      gamma: event.gamma,
      isAbsolute: true,
      hasSensor: true,
    }));
  }, []);

  const requestPermission = useCallback(async () => {
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      try {
        const permissionState = await (DeviceOrientationEvent as any).requestPermission();
        if (permissionState === 'granted') {
          setData(prev => ({ ...prev, permissionGranted: true }));
          window.addEventListener('deviceorientation', handleOrientation, true);
        } else {
          setData(prev => ({ ...prev, permissionGranted: false }));
        }
      } catch (error) {
        console.error(error);
        setData(prev => ({ ...prev, permissionGranted: false }));
      }
    } else {
      setData(prev => ({ ...prev, permissionGranted: true }));
      // Prefer absolute orientation for Android
      window.addEventListener('deviceorientationabsolute', handleAbsoluteOrientation as any, true);
      window.addEventListener('deviceorientation', handleOrientation, true);
    }

    // Check if sensors actually exist after a short delay
    setTimeout(() => {
      if (!hasReceivedData.current) {
        setData(prev => ({ ...prev, hasSensor: false }));
      }
    }, 2000);
  }, [handleOrientation, handleAbsoluteOrientation]);

  useEffect(() => {
    // Auto-request if not requiring user gesture (non-iOS)
    if (typeof (DeviceOrientationEvent as any).requestPermission !== 'function') {
      requestPermission();
    }
    
    return () => {
      window.removeEventListener('deviceorientationabsolute', handleAbsoluteOrientation as any, true);
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [requestPermission, handleOrientation, handleAbsoluteOrientation]);

  return { data, requestPermission };
}
