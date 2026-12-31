import { act, fireEvent, render, screen } from '@testing-library/react-native';
import PlaceScreen from '@/app/place/[id]';
import ExploreScreen from '@/app/(tabs)/index';
import { DISTRICTS, getPlace, getPlaces } from '@/core/data';
import { useApp } from '@/core/store';
import { dailyPick, nearestTo, sheetFilterCount } from '@/features/explore/logic';
import { districtTagline } from '@/features/explore/taglines';

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default);
// expo-font cannot find its nested expo-asset under Jest.
jest.mock('@expo/vector-icons/Ionicons', () => 'Ionicons');
let mockId = 'fatih-ayasofya';
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), canGoBack: () => true },
  useLocalSearchParams: () => ({ id: mockId }),
  useIsFocused: () => true,
}));

beforeEach(() => useApp.setState({ lang: 'tr', visited: {}, favorites: [], notes: {} }));

test('the daily pick reaches every place, is stable within a day and changes the next', () => {
  const places = getPlaces('tr');
  const at = (day: number, hour = 9) => dailyPick(places, new Date(2027, 0, day, hour)).id;
  expect(new Set(places.map((_, i) => at(i + 1))).size).toBe(places.length);
  expect(at(5, 0)).toBe(at(5, 23));
  expect(at(5)).not.toBe(at(6));
});
test('nearby places are the closest ones and exclude the place itself', () => {
  const p = getPlace('fatih-ayasofya', 'tr')!;
  const near = nearestTo(p.coords, getPlaces('tr'), 5, p.id);
  expect(near).toHaveLength(5);
  expect(near.some((x) => x.place.id === p.id)).toBe(false);
  expect(near.map((x) => x.km)).toEqual(near.map((x) => x.km).sort((a, b) => a - b));
});
test('the filter badge ignores category and sort', () => {
  expect(sheetFilterCount({ category: 'Kütüphane', sort: 'rating', district: 'Fatih', onlyFree: true, onlyMuzekart: false })).toBe(2);
});
test('every district has an English tagline', () => {
  for (const d of DISTRICTS) expect(districtTagline(d, 'en')).not.toBe(d.tagline);
});

test('searching narrows the list, hides the hero and can be reset', async () => {
  await render(<ExploreScreen />);
  expect(screen.getByText('266 mekan')).toBeTruthy();
  expect(screen.getByText('Bugünün önerisi')).toBeTruthy();
  const input = screen.getByLabelText('Mekan, ilçe veya lezzet ara');
  await fireEvent.changeText(input, 'zzzz');
  expect(screen.getByText('Uygun mekan bulunamadı')).toBeTruthy();
  expect(screen.queryByText('Bugünün önerisi')).toBeNull();
  expect(screen.getByLabelText('Mekan, ilçe veya lezzet ara')).toBe(input);
  await fireEvent.press(screen.getByLabelText('Aramayı temizle'));
  expect(screen.getByText('266 mekan')).toBeTruthy();
});
test('place detail toggles the visit and hides an English guide equal to the summary', async () => {
  await render(<PlaceScreen />);
  expect(screen.getByText('Rehber')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Gezdim olarak işaretle'));
  expect(useApp.getState().visited['fatih-ayasofya']).toBeTruthy();
  await act(async () => useApp.setState({ lang: 'en' }));
  await screen.rerender(<PlaceScreen />);
  expect(screen.queryByText('Guide')).toBeNull();
});
test('an unknown place shows the empty state', async () => {
  mockId = 'nope';
  await render(<PlaceScreen />);
  expect(screen.getByText('Bulunamadı')).toBeTruthy();
});
