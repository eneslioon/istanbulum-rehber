import { fireEvent, render, screen } from '@testing-library/react-native';
import KitScreen from '@/app/kit';
import PlanScreen from '@/app/(tabs)/plan';
import EventScreen from '@/app/event/[id]';
import RouteScreen from '@/app/route/[id]';
import { getEvents, getPlace, getRoutes } from '@/core/data';
import { useApp } from '@/core/store';
import { KIT } from '@/features/plan/kitContent';
import { filterEvents, NO_FILTER, richRuns, routeLegs } from '@/features/plan/logic';

// expo-font cannot resolve expo-asset under Jest: npm nests it inside expo/node_modules.
jest.mock('@expo/vector-icons/Ionicons', () => 'Ionicons');
jest.mock('@/features/explore/PlaceRow', () => ({ PlaceRow: () => null }));
const mockParams: { id: string } = { id: '' };
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn() },
  Stack: { Screen: () => null },
  useLocalSearchParams: () => mockParams,
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

beforeEach(() => useApp.setState({ lang: 'tr', visited: {}, savedEvents: [] }));

test('event filters combine', () => {
  const all = getEvents('tr');
  expect(all).toHaveLength(22);
  expect(filterEvents(all, NO_FILTER, [])).toHaveLength(22);
  const r = filterEvents(all, { ...NO_FILTER, free: true, category: 'Sergi' }, []);
  expect(r.length).toBeGreaterThan(0);
  expect(r.every((e) => e.isFree && e.category === 'Sergi')).toBe(true);
  expect(filterEvents(all, { ...NO_FILTER, saved: true }, [all[3].id])).toEqual([all[3]]);
});
test('every event place resolves, and the cistern event points at the cistern', () => {
  for (const e of getEvents('tr')) expect(getPlace(e.placeId ?? '', 'tr')).toBeDefined();
  expect(getEvents('tr')[0].placeId).toBe('fatih-yerebatan-sarnici');
});
test('a route has one leg fewer than stops', () => {
  for (const r of getRoutes('tr')) {
    const legs = routeLegs(r.placeIds.map((id) => getPlace(id, 'tr')!));
    expect(legs).toHaveLength(r.placeIds.length - 1);
    expect(legs.every((k) => Number.isFinite(k))).toBe(true);
  }
});
test('rich text and kit content are well formed', () => {
  expect(richRuns('a <strong>b</strong> c')).toEqual([{ text: 'a ', bold: false }, { text: 'b', bold: true }, { text: ' c', bold: false }]);
  expect(richRuns('<strong>b</strong>')).toEqual([{ text: 'b', bold: true }]);
  expect(KIT).toHaveLength(8);
  for (const s of KIT) for (const { title, text } of Object.values(s.content)) {
    expect(title).toBeTruthy();
    expect(richRuns(text).some((r) => /[<>]/.test(r.text))).toBe(false);
    if (s.phone) expect(text).toContain(s.phone.number);
  }
});
test('saving an event on the plan tab makes it findable under Saved', async () => {
  await render(<PlanScreen />);
  await fireEvent.press(screen.getByRole('tab', { name: 'Etkinlikler' }));
  await fireEvent.press(screen.getAllByLabelText('Etkinliği kaydet')[0]);
  expect(useApp.getState().savedEvents).toEqual([getEvents('tr')[0].id]);
  await fireEvent.press(screen.getByText('Kaydedilenler (1)'));
  expect(screen.getAllByLabelText('Kaydedilenlerden çıkar')).toHaveLength(1);
  expect(screen.queryAllByLabelText('Etkinliği kaydet')).toHaveLength(0);
});
test('route detail moves on to the next unvisited stop', async () => {
  const route = getRoutes('tr')[0];
  mockParams.id = route.id;
  await render(<RouteScreen />);
  expect(screen.getByText('Rotaya başla')).toBeTruthy();
  await fireEvent.press(screen.getAllByLabelText(/gezdim olarak işaretle/)[0]);
  expect(useApp.getState().visited[route.placeIds[0]]).toBeTruthy();
  expect(screen.getByText('Buradan devam et')).toBeTruthy();
  expect(screen.getByText(`1/${route.placeIds.length} durak gezildi`)).toBeTruthy();
});
test('event detail shows its fields and the right place', async () => {
  const event = getEvents('tr')[0];
  mockParams.id = event.id;
  await render(<EventScreen />);
  expect(screen.getByText(event.dateRange)).toBeTruthy();
  expect(screen.getByText(event.priceNote)).toBeTruthy();
  expect(screen.getByText(`Yol tarifi: ${getPlace('fatih-yerebatan-sarnici', 'tr')!.name}`)).toBeTruthy();
  await fireEvent.press(screen.getByText('Etkinliği kaydet'));
  expect(screen.getByText('Kaydedildi')).toBeTruthy();
});
test('an unknown route shows the empty state', async () => {
  mockParams.id = 'nope';
  await render(<RouteScreen />);
  expect(screen.getByText('Bulunamadı')).toBeTruthy();
});
test('kit sections expand', async () => {
  await render(<KitScreen />);
  const rail = screen.getByRole('button', { name: 'Ana Raylı Sistem Omurgası' });
  expect(screen.queryByText(/T1 \(Kabataş–Bağcılar\)/)).toBeNull();
  await fireEvent.press(rail);
  expect(screen.getAllByText(/T1 \(Kabataş–Bağcılar\)/).length).toBeGreaterThan(0);
});
