import { fireEvent, render, screen } from '@testing-library/react-native';
import { createElement } from 'react';
import MapScreen from '@/app/(tabs)/map';
import { DISTRICTS, getPlace, getPlaces, getRoutes } from '@/core/data';
import { useApp } from '@/core/store';
import type { LatLng } from '@/core/types';
import { hitTest, clusterPoints, clusterZoom, deltaOf, DISTRICT_SHAPES, districtAt, fitRegion, simplify, SINGLES_ZOOM, visibleClusters, zoomOf } from '@/features/map/geo';
import { STRINGS } from '@/i18n';

const mockNav = { params: {} as object, setParams: jest.fn() };
jest.mock('@expo/vector-icons/Ionicons', () => () => null);
jest.mock('react-native-reanimated', () => {
  const { View } = jest.requireActual('react-native');
  return { __esModule: true, default: { View }, FadeInDown: { duration: () => undefined } };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }) }));
jest.mock('expo-router', () => ({
  router: { push: jest.fn() },
  useFocusEffect: (f: () => void) => jest.requireActual('react').useEffect(f, [f]),
  useLocalSearchParams: () => mockNav.params,
  useNavigation: () => mockNav,
}));
jest.mock('react-native-maps', () => {
  const { View } = jest.requireActual('react-native');
  return { __esModule: true, default: View, Marker: View, Polygon: () => null, Polyline: () => null };
});

const places = getPlaces('tr');
const ids = (cs: { items: { id: string }[] }[]) => cs.flatMap((c) => c.items.map((p) => p.id)).sort();
const all = places.map((p) => p.id).sort();

test('simplify drops points on a line and keeps corners and the closing point', () => {
  const ring: LatLng[] = [[0, 0], [0, 0.5], [0, 1], [1, 1], [1, 0], [0, 0]];
  expect(simplify(ring, 0.001)).toEqual([[0, 0], [0, 1], [1, 1], [1, 0], [0, 0]]);
});
test('every district keeps a closed shape with fewer points', () => {
  expect(DISTRICT_SHAPES).toHaveLength(39);
  for (const { rings } of DISTRICT_SHAPES) {
    expect(rings.length).toBeGreaterThan(0);
    for (const r of rings) expect(r[0]).toEqual(r[r.length - 1]);
  }
  const count = (ds: { rings: LatLng[][] }[]) => ds.flatMap((d) => d.rings.flat()).length;
  expect(count(DISTRICT_SHAPES)).toBeLessThan(count(DISTRICTS));
});
test('a tap finds its district, and none at sea', () => {
  expect(districtAt([41.0086, 28.9802])).toBe('Fatih');
  expect(districtAt([40.9905, 29.0275])).toBe('Kadıköy');
  expect(districtAt([40.75, 28.6])).toBeUndefined();
});
test('clusters hold every place once at any zoom and split when zoomed in', () => {
  let last = 0;
  for (const z of [8, 10, 12, 14, 16, SINGLES_ZOOM]) {
    const cs = clusterPoints(places, z);
    expect(ids(cs)).toEqual(all);
    expect(new Set(cs.map((c) => c.id)).size).toBe(cs.length);
    expect(cs.length).toBeGreaterThanOrEqual(last);
    last = cs.length;
  }
  expect(clusterPoints(places, 8).length).toBeLessThan(40);
  expect(last).toBe(places.length);
});
test('clusters follow the region: zoom groups, position culls', () => {
  const region = { latitude: 41.01, longitude: 28.97, latitudeDelta: 0.1, longitudeDelta: deltaOf(12.3, 375) };
  expect(clusterZoom(region, 375)).toBe(12);
  const cs = clusterPoints(places, clusterZoom(region, 375));
  const near = visibleClusters(cs, region);
  expect(near.length).toBeGreaterThan(0);
  expect(near.length).toBeLessThan(cs.length);
  expect(visibleClusters(cs, { ...region, latitude: 45 })).toEqual([]);
});
test('fitRegion keeps all points inside the free area', () => {
  const size = { width: 375, height: 618 };
  const pad = { top: 170, right: 72, bottom: 230, left: 36 };
  const pts = places.map((p) => p.coords);
  const r = fitRegion(pts, size, pad, 0.001);
  for (const [lat, lng] of pts) {
    const x = size.width / 2 + ((lng - r.longitude) / r.longitudeDelta) * size.width;
    const y = size.height / 2 - ((lat - r.latitude) / r.latitudeDelta) * size.height;
    expect(x).toBeGreaterThanOrEqual(pad.left - 0.01);
    expect(x).toBeLessThanOrEqual(size.width - pad.right + 0.01);
    expect(y).toBeGreaterThanOrEqual(pad.top - 0.01);
    expect(y).toBeLessThanOrEqual(size.height - pad.bottom + 0.01);
  }
  expect(zoomOf(fitRegion([pts[0]], size, pad, deltaOf(15.5, 375)).longitudeDelta, 375)).toBeCloseTo(15.5);
});

describe('params from other screens', () => {
  const setParams = (p: object) => { mockNav.params = p; };
  const open = async (p: object) => {
    setParams(p);
    await screen.rerender(createElement(MapScreen));
  };
  beforeEach(() => { setParams({}); mockNav.setParams.mockClear(); });

  test('a place opens its card, is cleared, and opens again after closing', async () => {
    const place = getPlace('fatih-ayasofya', 'tr')!;
    useApp.setState({ lang: 'tr' });
    await render(createElement(MapScreen));
    for (let i = 0; i < 2; i++) {
      await open({ place: place.id });
      expect(mockNav.setParams).toHaveBeenLastCalledWith({ route: undefined, place: undefined, district: undefined });
      expect(screen.getByText(place.name)).toBeTruthy();
      await open({});
      await fireEvent.press(screen.getByLabelText('Kapat'));
      expect(screen.queryByText(place.name)).toBeNull();
    }
    expect(mockNav.setParams).toHaveBeenCalledTimes(2);
  });
  test('a route shows its banner and stops until closed; an unknown id says so', async () => {
    const route = getRoutes('tr')[0];
    await render(createElement(MapScreen));
    await open({ route: route.id });
    await open({});
    expect(screen.getByText(route.title)).toBeTruthy();
    expect(screen.getAllByLabelText(/^\d+\. durak/).length).toBeGreaterThanOrEqual(route.placeIds.length);
    await fireEvent.press(screen.getByLabelText('Rotayı kapat'));
    expect(screen.queryByText(route.title)).toBeNull();
    await open({ district: 'nope' });
    expect(screen.getByText(STRINGS.tr.mapMissing)).toBeTruthy();
  });
});

test('hitTest finds the marker under a tap and ignores ones out of reach', () => {
  const region = { latitude: 41, longitude: 29, latitudeDelta: 0.3, longitudeDelta: 0.4 };
  const pins: LatLng[] = [[41, 29], [41, 29.03], [41.02, 29]];
  const hit = (at: LatLng) => hitTest(pins, (p) => p, at, region, 400, 23);
  expect(hit([41, 29.005])).toBe(pins[0]);
  expect(hit([41, 29.02])).toBe(pins[1]);
  expect(hit([41.016, 29.001])).toBe(pins[2]);
  expect(hit([41, 29.06])).toBeUndefined();
});
