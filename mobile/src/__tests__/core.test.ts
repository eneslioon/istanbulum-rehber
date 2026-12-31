import { DISTRICTS, getPlace, getPlaces, getRoutes, TOTAL_PLACES } from '@/core/data';
import { districtProgress, getBadges, listProgress } from '@/core/progress';
import { distanceKm, filterPlaces, normalize } from '@/core/search';
import { useApp } from '@/core/store';
import { STRINGS } from '@/i18n';

const none = { visited: new Set<string>() };

test('data is complete in both languages', () => {
  expect(TOTAL_PLACES).toBe(266);
  expect(DISTRICTS).toHaveLength(39);
  for (const p of getPlaces('en')) expect(p.name && p.summary && p.guide && p.coords.length === 2).toBeTruthy();
  for (const r of getRoutes('tr')) for (const id of r.placeIds) expect(getPlace(id, 'tr')).toBeDefined();
});
test('search ignores case and Turkish diacritics', () => {
  expect(normalize('BEŞİKTAŞ Işık')).toBe('besiktas isik');
  const a = filterPlaces(getPlaces('tr'), { search: 'besiktas' }, none);
  expect(a.length).toBeGreaterThan(0);
  expect(filterPlaces(getPlaces('tr'), { search: 'BEŞİKTAŞ' }, none)).toEqual(a);
});
test('filters combine and do not mutate the source', () => {
  const src = getPlaces('tr');
  const first = src[0];
  const r = filterPlaces(src, { district: 'Fatih', onlyFree: true, sort: 'rating' }, none);
  expect(r.every((p) => p.district === 'Fatih' && p.isFree)).toBe(true);
  expect(r[0].googleRating).toBeGreaterThanOrEqual(r[r.length - 1].googleRating);
  expect(src[0]).toBe(first);
});
test('distance Galata to Hagia Sophia is about 2 km', () => {
  const d = distanceKm([41.0256, 28.9742], [41.0086, 28.9802]);
  expect(d).toBeGreaterThan(1.8);
  expect(d).toBeLessThan(2.1);
});
test('visits drive progress and badges', () => {
  const s = useApp.getState();
  const fatih = getPlaces('tr').filter((p) => p.district === 'Fatih').slice(0, 8);
  fatih.forEach((p) => s.toggleVisited(p.id));
  const visited = new Set(Object.keys(useApp.getState().visited));
  expect(districtProgress('Fatih', visited).count).toBe(8);
  const badges = getBadges(visited, 0);
  expect(badges).toHaveLength(17);
  expect(badges.find((b) => b.id === 'fatih')?.unlocked).toBe(true);
  expect(badges.find((b) => b.id === 'five')).toMatchObject({ count: 8, unlocked: false });
  expect(s.toggleVisited(fatih[0].id)).toBe(false);
});
test('an empty note is removed', () => {
  const s = useApp.getState();
  s.setNote('x', 4, ' iyi ');
  expect(useApp.getState().notes.x.text).toBe('iyi');
  s.setNote('x', 0, ' ');
  expect(useApp.getState().notes.x).toBeUndefined();
});
test('every string has both languages', () => {
  expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.tr).sort());
});
test('percentages never round to 0 or 100 too early', () => {
  const ids = getPlaces('tr').map((p) => p.id);
  expect(listProgress(ids, new Set()).pct).toBe(0);
  expect(listProgress(ids, new Set(ids.slice(0, 1))).pct).toBe(1);
  expect(listProgress(ids, new Set(ids.slice(1))).pct).toBe(99);
  expect(listProgress(ids, new Set(ids)).pct).toBe(100);
});
