import { Accelerometer } from 'expo-sensors';
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { TiltDetector, type TiltAction } from './game/tilt';

// Android reports +1 on z when the screen faces the ceiling, iOS reports -1.
const SIGN = Platform.OS === 'ios' ? -1 : 1;

/**
 * Reads the accelerometer, which nearly every phone has. DeviceMotion also needs a gyroscope,
 * and many cheap Android phones do not have one.
 */
export function useTilt(enabled: boolean, onTilt: (action: TiltAction) => void, onSample: (upright: boolean, ms: number) => void) {
  const [available, setAvailable] = useState(false);
  const [detector] = useState(() => new TiltDetector());
  const handlers = useRef({ onTilt, onSample });
  useEffect(() => {
    handlers.current = { onTilt, onSample };
  });

  useEffect(() => {
    if (!enabled || Platform.OS === 'web') return;
    let stopped = false;
    let subscription: { remove: () => void } | undefined;
    Accelerometer.isAvailableAsync()
      .then((ok) => {
        if (stopped || !ok) return;
        setAvailable(true);
        Accelerometer.setUpdateInterval(40);
        let last = 0;
        subscription = Accelerometer.addListener(({ x, y, z, timestamp }) => {
          const ms = last ? Math.min(500, Math.max(1, (timestamp - last) * 1000)) : 40;
          last = timestamp;
          const action = detector.feed({ x, y, z: z * SIGN }, ms);
          handlers.current.onSample(detector.upright, ms);
          if (action) handlers.current.onTilt(action);
        });
      })
      .catch(() => {});
    return () => {
      stopped = true;
      subscription?.remove();
      setAvailable(false);
    };
  }, [enabled, detector]);

  return { available, calibrate: () => detector.calibrate() };
}
