import * as Location from 'expo-location';
import type { LatLng } from '@/core/types';

const timeout = (ms: number) => new Promise<null>((resolve) => setTimeout(() => resolve(null), ms));

export async function locate(): Promise<LatLng | 'denied' | 'unavailable'> {
  try {
    if (!(await Location.requestForegroundPermissionsAsync()).granted) return 'denied';
    const pos =
      (await Location.getLastKnownPositionAsync({ maxAge: 60_000 })) ??
      (await Promise.race([Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }), timeout(12_000)]));
    if (pos) return [pos.coords.latitude, pos.coords.longitude];
  } catch {
    // Location services are off or no provider answered.
  }
  return 'unavailable';
}
