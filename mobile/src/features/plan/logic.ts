import { distanceKm, formatKm } from '@/core/search';
import type { CityEvent, EventCategory, Lang, LatLng, Place } from '@/core/types';
import type { IconName } from '@/components/ui';
import type { StringKey } from '@/i18n';

export const EVENT_CATEGORIES: { id: EventCategory; label: StringKey; icon: IconName }[] = [
  { id: 'Sergi', label: 'planCatExhibition', icon: 'color-palette-outline' },
  { id: 'Konser & Sahne', label: 'planCatConcert', icon: 'musical-notes-outline' },
  { id: 'Festival', label: 'planCatFestival', icon: 'sparkles-outline' },
  { id: 'Gece & Tur', label: 'planCatNight', icon: 'moon-outline' },
];
export const eventCategory = (id: EventCategory) => EVENT_CATEGORIES.find((c) => c.id === id) ?? EVENT_CATEGORIES[0];

export interface EventFilter { free: boolean; saved: boolean; category: EventCategory | null }
export const NO_FILTER: EventFilter = { free: false, saved: false, category: null };
export const filterEvents = (events: CityEvent[], f: EventFilter, saved: string[]) =>
  events.filter((e) => (!f.free || e.isFree) && (!f.saved || saved.includes(e.id)) && (!f.category || e.category === f.category));

/** legs[i] is the straight-line distance from stop i to stop i + 1. */
export const routeLegs = (stops: Pick<Place, 'coords'>[]) =>
  stops.slice(1).map((s, i) => distanceKm(stops[i].coords, s.coords));
export const kmLabel = (km: number, lang: Lang) => (lang === 'tr' ? formatKm(km).replace('.', ',') : formatKm(km));
/** Source distances use a decimal point in both languages. */
export const sourceKm = (s: string, lang: Lang) => (lang === 'tr' ? s.replace(/(\d)\.(\d)/, '$1,$2') : s);

/** Splits `a <strong>b</strong> c` into plain and bold runs. */
export const richRuns = (s: string) =>
  s.split(/<\/?strong>/).map((text, i) => ({ text, bold: i % 2 === 1 })).filter((r) => r.text);

export const directionsUrl = ([lat, lng]: LatLng, os: string) =>
  os === 'ios' ? `https://maps.apple.com/?daddr=${lat},${lng}` : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
