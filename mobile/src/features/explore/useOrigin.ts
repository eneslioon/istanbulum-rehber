import * as Location from 'expo-location';
import { useCallback, useState } from 'react';
import type { LatLng } from '@/core/types';

export type OriginStatus = 'idle' | 'loading' | 'ready' | 'denied' | 'unavailable';

const TIMEOUT_MS = 12_000;
const timeout = () => new Promise<null>((resolve) => setTimeout(() => resolve(null), TIMEOUT_MS));

/** The user's position, asked for only when `locate` is called. */
export function useOrigin() {
  const [origin, setOrigin] = useState<LatLng | null>(null);
  const [status, setStatus] = useState<OriginStatus>('idle');

  const locate = useCallback(async (): Promise<boolean> => {
    setStatus('loading');
    try {
      if (!(await Location.requestForegroundPermissionsAsync()).granted) {
        setStatus('denied');
        return false;
      }
      // A fix can take forever indoors, so accept a recent one and stop waiting after a while.
      const pos =
        (await Location.getLastKnownPositionAsync({ maxAge: 5 * 60_000 })) ??
        (await Promise.race([Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }), timeout()]));
      if (pos) {
        setOrigin([pos.coords.latitude, pos.coords.longitude]);
        setStatus('ready');
        return true;
      }
    } catch {
      // Location services are off or no provider answered.
    }
    setStatus('unavailable');
    return false;
  }, []);

  return { origin, status, locate };
}
