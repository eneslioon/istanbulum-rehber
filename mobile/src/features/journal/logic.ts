import { getEvent, getPlace } from '@/core/data';
import type { Badge } from '@/core/progress';
import type { AppState } from '@/core/store';
import type { JournalNote, Lang, Place, UserPhoto } from '@/core/types';

export type Section = 'visits' | 'photos' | 'notes' | 'favorites';
export type JournalData = Pick<AppState, 'visited' | 'photos' | 'notes' | 'favorites'>;
export type Row =
  | { kind: 'date'; key: string; label: string }
  | { kind: 'place'; key: string; place: Place }
  | { kind: 'photos'; key: string; photos: UserPhoto[] }
  | { kind: 'note'; key: string; place: Place; note: JournalNote };

export const PHOTO_COLUMNS = 3;

export const formatDate = (iso: string, lang: Lang) =>
  new Date(iso).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

/** Rows for one section, newest first. Ids that no longer exist in the data are skipped. */
export function journalRows(section: Section, d: JournalData, lang: Lang): Row[] {
  const rows: Row[] = [];
  if (section === 'visits') {
    let day = '';
    for (const [id, iso] of Object.entries(d.visited).sort((a, b) => b[1].localeCompare(a[1]))) {
      const place = getPlace(id, lang);
      if (!place) continue;
      const label = formatDate(iso, lang);
      if (label !== day) rows.push({ kind: 'date', key: `d-${label}`, label });
      day = label;
      rows.push({ kind: 'place', key: id, place });
    }
  } else if (section === 'photos') {
    for (let i = 0; i < d.photos.length; i += PHOTO_COLUMNS) {
      const photos = d.photos.slice(i, i + PHOTO_COLUMNS);
      rows.push({ kind: 'photos', key: photos[0].id, photos });
    }
  } else if (section === 'notes') {
    for (const [id, note] of Object.entries(d.notes).sort((a, b) => b[1].updatedAt.localeCompare(a[1].updatedAt))) {
      const place = getPlace(id, lang);
      if (place) rows.push({ kind: 'note', key: id, place, note });
    }
  } else {
    for (const id of d.favorites) {
      const place = getPlace(id, lang);
      if (place) rows.push({ kind: 'place', key: id, place });
    }
  }
  return rows;
}

/** Locked badges closest to completion; ties go to the one with the fewest steps left. */
export const nextBadges = (badges: Badge[], n = 3) =>
  badges
    .filter((b) => !b.unlocked)
    .sort((a, b) => b.count / b.goal - a.count / a.goal || a.goal - a.count - (b.goal - b.count))
    .slice(0, n);

export function exportJournal(s: JournalData & Pick<AppState, 'name' | 'savedEvents'>, lang: Lang, now = new Date()) {
  const name = (id: string) => getPlace(id, lang)?.name ?? id;
  return JSON.stringify({
    app: "İstanbul'um",
    exportedAt: now.toISOString(),
    name: s.name,
    visited: Object.entries(s.visited).map(([id, visitedAt]) => ({ id, name: name(id), visitedAt })),
    favorites: s.favorites.map((id) => ({ id, name: name(id) })),
    savedEvents: s.savedEvents.map((id) => ({ id, title: getEvent(id, lang)?.title ?? id })),
    notes: Object.entries(s.notes).map(([id, note]) => ({ id, name: name(id), ...note })),
    photos: s.photos.map(({ placeId, caption, createdAt }) => ({ id: placeId, name: name(placeId), caption, createdAt })),
  }, null, 2);
}
