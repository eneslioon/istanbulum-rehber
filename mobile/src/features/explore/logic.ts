import { distanceKm, type PlaceFilter } from '@/core/search';
import type { LatLng, Place } from '@/core/types';

const dayOfYear = (d: Date) =>
  Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 1)) / 86_400_000);

/**
 * The day's suggestion. The data is grouped by district, so stepping by a stride coprime with the
 * list length changes district daily and still reaches every place before repeating.
 */
export function dailyPick(places: Place[], date = new Date()): Place {
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  let stride = 97;
  while (gcd(stride, places.length) !== 1) stride++;
  return places[(dayOfYear(date) * stride) % places.length];
}

export type ExploreFilter = Omit<PlaceFilter, 'search'>;
export const NO_FILTER: ExploreFilter = {};

/** Filters set in the sheet. Category has its own chips, and a sort order hides nothing. */
export const sheetFilterCount = (f: ExploreFilter) =>
  [f.district, f.onlyFree, f.onlyMuzekart, f.onlyUnvisited, f.onlyFavorites].filter(Boolean).length;
export const isFiltering = (f: ExploreFilter) => !!f.category || sheetFilterCount(f) > 0;

export interface Nearby { place: Place; km: number }
export const nearestTo = (origin: LatLng, places: Place[], limit: number, excludeId?: string): Nearby[] =>
  places
    .filter((p) => p.id !== excludeId)
    .map((place) => ({ place, km: distanceKm(origin, place.coords) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, limit);
