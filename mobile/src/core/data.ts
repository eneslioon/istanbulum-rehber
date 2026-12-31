import type { ImageSourcePropType } from 'react-native';
import type { CategoryId, CityEvent, CityRoute, District, Lang, Place } from './types';
import placesJson from '../data/places.json';
import districtsJson from '../data/districts.json';
import eventsJson from '../data/events.json';
import routesJson from '../data/routes.json';
import { PLACE_IMAGES } from '../data/images';

type Raw<T> = T & { en: Partial<T> };

/** Splits raw rows into fully resolved Turkish and English lists. */
function localize<T extends object>(rows: Raw<T>[]): Record<Lang, T[]> {
  const tr: T[] = [];
  const en: T[] = [];
  for (const { en: over, ...base } of rows) {
    tr.push(base as unknown as T);
    en.push({ ...(base as unknown as T), ...over });
  }
  return { tr, en };
}
const index = <T extends { id: string }>(l: Record<Lang, T[]>): Record<Lang, Map<string, T>> => ({
  tr: new Map(l.tr.map((x) => [x.id, x])),
  en: new Map(l.en.map((x) => [x.id, x])),
});

const places = localize(placesJson as unknown as Raw<Place>[]);
const events = localize(eventsJson as unknown as Raw<CityEvent>[]);
const routes = localize(routesJson as unknown as Raw<CityRoute>[]);
const placeIdx = index(places);
const eventIdx = index(events);
const routeIdx = index(routes);

export const DISTRICTS = districtsJson as unknown as District[];
export const TOTAL_PLACES = placesJson.length;
export const CATEGORIES: { id: CategoryId; icon: string; en: string }[] = [
  { id: 'Müze & Saray', icon: 'business-outline', en: 'Museums & Palaces' },
  { id: 'Cami & Tarihi Yapı', icon: 'moon-outline', en: 'Mosques & Historic Sites' },
  { id: 'Doğa & Park', icon: 'leaf-outline', en: 'Nature & Parks' },
  { id: 'Kütüphane', icon: 'library-outline', en: 'Libraries' },
  { id: 'Cadde & Sokak', icon: 'walk-outline', en: 'Streets & Quarters' },
  { id: 'Meşhur Lezzet', icon: 'restaurant-outline', en: 'Local Flavors' },
];

export const getPlaces = (lang: Lang) => places[lang];
export const getPlace = (id: string, lang: Lang) => placeIdx[lang].get(id);
export const getEvents = (lang: Lang) => events[lang];
export const getEvent = (id: string, lang: Lang) => eventIdx[lang].get(id);
export const getRoutes = (lang: Lang) => routes[lang];
export const getRoute = (id: string, lang: Lang) => routeIdx[lang].get(id);
export const getDistrict = (id: string) => DISTRICTS.find((d) => d.id === id);
export const placeImage = (id: string): ImageSourcePropType | undefined => PLACE_IMAGES[id];
export const categoryLabel = (id: CategoryId, lang: Lang) =>
  lang === 'en' ? (CATEGORIES.find((c) => c.id === id)?.en ?? id) : id;
