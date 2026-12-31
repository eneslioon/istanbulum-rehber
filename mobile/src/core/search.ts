import type { CategoryId, LatLng, Place } from './types';

const MAP: Record<string, string> = { ı: 'i', ğ: 'g', ü: 'u', ş: 's', ö: 'o', ç: 'c', â: 'a', î: 'i', û: 'u' };
/** Case- and diacritic-insensitive form, so "besiktas" finds "Beşiktaş". */
export const normalize = (s: string) =>
  s.replace(/İ/g, 'i').replace(/I/g, 'i').toLowerCase().replace(/[ığüşöçâîû]/g, (c) => MAP[c]);

export type SortKey = 'featured' | 'rating' | 'unvisited' | 'nearest';
export interface PlaceFilter {
  search?: string;
  district?: string | null;
  category?: CategoryId | null;
  onlyFree?: boolean;
  onlyMuzekart?: boolean;
  onlyUnvisited?: boolean;
  onlyVisited?: boolean;
  onlyFavorites?: boolean;
  sort?: SortKey;
}
interface Ctx { visited: ReadonlySet<string>; favorites?: ReadonlySet<string>; origin?: LatLng | null }

const haystacks = new WeakMap<Place, string>();
const haystack = (p: Place) => {
  let h = haystacks.get(p);
  if (!h) {
    h = normalize([p.name, p.district, p.category, p.summary, p.transport, p.nearbyFood, ...p.tags].join(' '));
    haystacks.set(p, h);
  }
  return h;
};

export function filterPlaces(places: Place[], f: PlaceFilter, ctx: Ctx): Place[] {
  const words = normalize(f.search ?? '').split(/\s+/).filter(Boolean);
  const list = places.filter(
    (p) =>
      (!f.district || p.district === f.district) &&
      (!f.category || p.category === f.category) &&
      (!f.onlyFree || p.isFree) &&
      (!f.onlyMuzekart || p.muzekartValid) &&
      (!f.onlyUnvisited || !ctx.visited.has(p.id)) &&
      (!f.onlyVisited || ctx.visited.has(p.id)) &&
      (!f.onlyFavorites || !!ctx.favorites?.has(p.id)) &&
      words.every((w) => haystack(p).includes(w)),
  );
  const { origin } = ctx;
  if (f.sort === 'rating') list.sort((a, b) => b.googleRating - a.googleRating);
  else if (f.sort === 'unvisited') list.sort((a, b) => +ctx.visited.has(a.id) - +ctx.visited.has(b.id));
  else if (f.sort === 'nearest' && origin)
    list.sort((a, b) => distanceKm(origin, a.coords) - distanceKm(origin, b.coords));
  return list;
}

/** Great-circle distance in km. */
export function distanceKm([lat1, lng1]: LatLng, [lat2, lng2]: LatLng) {
  const r = Math.PI / 180;
  const a =
    Math.sin(((lat2 - lat1) * r) / 2) ** 2 +
    Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lng2 - lng1) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a));
}
export const formatKm = (km: number) => (km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`);
