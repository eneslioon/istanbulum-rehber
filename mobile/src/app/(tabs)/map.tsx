import { useFocusEffect, useLocalSearchParams, useNavigation } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Keyboard, StyleSheet, View } from 'react-native';
import type { Region } from 'react-native-maps';
import { IconButton, T } from '@/components/ui';
import { getDistrict, getPlace, getPlaces, getRoute } from '@/core/data';
import { distanceKm, filterPlaces, type PlaceFilter } from '@/core/search';
import { useVisitedSet } from '@/core/store';
import { space, useTheme } from '@/core/theme';
import type { LatLng, Place } from '@/core/types';
import { PlaceRow } from '@/features/explore/PlaceRow';
import { DistrictCard, NoticeCard, PlaceCard, type NoticeKind } from '@/features/map/cards';
import { clusterPoints, clusterZoom, deltaOf, districtAt, fitRegion, visibleClusters, type Cluster, type Size } from '@/features/map/geo';
import { locate } from '@/features/map/locate';
import { MapCanvas } from '@/features/map/MapCanvas';
import type { MapCanvasRef } from '@/features/map/MapCanvas.types';
import { MapPanel } from '@/features/map/MapPanel';
import { useT } from '@/i18n';

/** Historic centre and the Bosphorus */
const HOME: Region = { latitude: 41.045, longitude: 29.0, latitudeDelta: 0.45, longitudeDelta: 0.32 };
type Selection = { kind: 'place' | 'district'; id: string } | null;
type Params = { route?: string; place?: string; district?: string };

export default function MapScreen() {
  const c = useTheme();
  const { t, lang } = useT();
  const visited = useVisitedSet();
  const navigation = useNavigation<{ setParams: (p: Params) => void }>();
  const params = useLocalSearchParams<Params>();

  const [filter, setFilter] = useState<PlaceFilter>({});
  const [selection, setSelection] = useState<Selection>(null);
  const [routeId, setRouteId] = useState<string | null>(null);
  const [notice, setNotice] = useState<NoticeKind | null>(null);
  const [list, setList] = useState(false);
  const [regions, setRegions] = useState(true);
  const [satellite, setSatellite] = useState(false);
  const [origin, setOrigin] = useState<LatLng | null>(null);
  const [locating, setLocating] = useState(false);
  const [region, setRegion] = useState(HOME);
  const [width, setWidth] = useState(375);
  const [panelHeight, setPanelHeight] = useState(0);
  const [cardHeight, setCardHeight] = useState(0);

  const map = useRef<MapCanvasRef>(null);
  const size = useRef<Size | null>(null);
  const ready = useRef(false);
  const pendingMove = useRef<(() => void) | null>(null);
  const markerPressedAt = useRef(0);

  const flushMove = useCallback(() => {
    if (!ready.current || !size.current) return;
    pendingMove.current?.();
    pendingMove.current = null;
  }, []);
  /** Frames the points between the overlays; waits until the map is laid out. */
  const show = useCallback((points: LatLng[], maxZoom: number, withBanner = false) => {
    pendingMove.current = () => {
      const s = size.current!;
      const pad = { top: withBanner ? 260 : 170, right: 72, bottom: 230, left: 36 };
      map.current?.animateToRegion(fitRegion(points, s, pad, deltaOf(maxZoom, s.width)), 500);
    };
    flushMove();
  }, [flushMove]);

  const openPlace = useCallback((id: string) => {
    const place = getPlace(id, 'tr');
    if (!place) return setNotice('missing');
    setNotice(null);
    setSelection({ kind: 'place', id });
    show([place.coords], 15.5);
  }, [show]);

  // Params are one-shot commands: they are cleared once applied, so opening the same target again works.
  const { route: routeParam, place: placeParam, district: districtParam } = params;
  useFocusEffect(useCallback(() => {
    if (!routeParam && !placeParam && !districtParam) return;
    navigation.setParams({ route: undefined, place: undefined, district: undefined });
    Keyboard.dismiss();
    setList(false);
    setNotice(null);
    setSelection(null);
    setRouteId(null);
    if (routeParam) {
      const stops = getRoute(routeParam, 'tr')?.placeIds.flatMap((id) => getPlace(id, 'tr') ?? []);
      if (!stops?.length) return setNotice('missing');
      setRouteId(routeParam);
      show(stops.map((p) => p.coords), 15.5, true);
    } else if (placeParam) {
      openPlace(placeParam);
    } else if (districtParam) {
      const d = getDistrict(districtParam);
      if (!d) return setNotice('missing');
      setRegions(true);
      setSelection({ kind: 'district', id: d.id });
      show(d.rings.flat(), 15);
    }
  }, [routeParam, placeParam, districtParam, navigation, openPlace, show]));

  const route = routeId ? getRoute(routeId, lang) : undefined;
  const stops = useMemo(() => route?.placeIds.flatMap((id) => getPlace(id, lang) ?? []) ?? [], [route, lang]);
  const stopNumbers = useMemo(() => new Map(stops.map((p, i) => [p.id, i + 1])), [stops]);
  const results = useMemo(() => filterPlaces(getPlaces(lang), filter, { visited }), [lang, filter, visited]);

  const selectedPlace = selection?.kind === 'place' ? getPlace(selection.id, lang) : undefined;
  const selectedDistrict = selection?.kind === 'district' ? getDistrict(selection.id) : undefined;

  // The selected place and route stops are drawn on their own, so filters and clusters never hide them.
  const zoom = clusterZoom(region, width);
  const selectedId = selectedPlace?.id;
  const clusters = useMemo(
    () => clusterPoints(results.filter((p) => p.id !== selectedId && !stopNumbers.has(p.id)), zoom),
    [results, selectedId, stopNumbers, zoom],
  );
  const shown = useMemo(() => visibleClusters(clusters, region), [clusters, region]);
  const pinned = selectedPlace && !stopNumbers.has(selectedPlace.id) ? [...stops, selectedPlace] : stops;

  const onMarker = useCallback((id: string) => {
    markerPressedAt.current = Date.now();
    Keyboard.dismiss();
    setNotice(null);
    setSelection({ kind: 'place', id });
  }, []);
  const onCluster = useCallback((cl: Cluster<Place>) => {
    markerPressedAt.current = Date.now();
    Keyboard.dismiss();
    const s = size.current;
    if (!s) return;
    const pad = { top: 170, right: 72, bottom: 120, left: 36 };
    const next = fitRegion(cl.items.map((p) => p.coords), s, pad, deltaOf(17, s.width));
    // Always at least one zoom level closer, or a wide cluster would seem not to react.
    const k = Math.min(1, region.longitudeDelta / 2 / next.longitudeDelta);
    map.current?.animateToRegion({ ...next, latitudeDelta: next.latitudeDelta * k, longitudeDelta: next.longitudeDelta * k }, 400);
  }, [region.longitudeDelta]);

  const onMapPress = (at: LatLng) => {
    // A marker tap can also reach the map a little later.
    if (Date.now() - markerPressedAt.current < 500) return;
    Keyboard.dismiss();
    setNotice(null);
    const id = regions && !selectedPlace ? districtAt(at) : undefined;
    setSelection(id && id !== selectedDistrict?.id ? { kind: 'district', id } : null);
  };

  const onLocate = async () => {
    if (locating) return;
    setLocating(true);
    const at = await locate();
    setLocating(false);
    if (typeof at === 'string') return setNotice(at);
    setOrigin(at);
    if (!districtAt(at) && distanceKm(at, [HOME.latitude, HOME.longitude]) > 90) return setNotice('outside');
    setNotice(null);
    show([at], 14.5);
  };
  const onReset = () => {
    setSelection(null);
    setNotice(null);
    // The whole province is 150 km wide and would merge nearly every place into one cluster.
    map.current?.animateToRegion(HOME, 500);
  };
  const onSubmit = () => {
    if (list || !results.length || !filter.search?.trim()) return;
    if (results.length === 1) openPlace(results[0].id);
    else show(results.map((p) => p.coords), 15.5);
  };

  const rows = useMemo(() => {
    if (!list) return [];
    const rest = results.filter((p) => !stopNumbers.has(p.id));
    if (origin) rest.sort((a, b) => distanceKm(origin, a.coords) - distanceKm(origin, b.coords));
    return [...stops, ...rest];
  }, [list, results, stops, stopNumbers, origin]);

  const closeCard = () => setSelection(null);

  return (
    <View style={styles.fill}>
      <View style={styles.fill} accessibilityElementsHidden={list} importantForAccessibility={list ? 'no-hide-descendants' : 'auto'}>
        <MapCanvas
          ref={map}
          initialRegion={HOME}
          satellite={satellite} regions={regions} visited={visited}
          selectedPlace={selectedId} selectedDistrict={selectedDistrict?.id}
          stops={stops} stopNumbers={stopNumbers} clusters={shown} pinned={pinned}
          showUser={!!origin} bottomInset={cardHeight}
          onLayout={(e) => {
            const { width: w, height } = e.nativeEvent.layout;
            if (!w || !height) return;
            size.current = { width: w, height };
            setWidth(w);
            flushMove();
          }}
          onReady={() => { ready.current = true; flushMove(); }}
          onPress={onMapPress}
          onRegion={(r) => { if (r.longitudeDelta > 0 && r.latitudeDelta > 0) setRegion(r); }}
          onPlace={onMarker} onCluster={onCluster}
        />
      </View>

      {list ? (
        <FlatList
          style={[StyleSheet.absoluteFill, { backgroundColor: c.bg }]}
          contentContainerStyle={[styles.list, { paddingTop: panelHeight + space.sm }]}
          scrollIndicatorInsets={{ top: panelHeight }}
          data={rows}
          keyExtractor={(p) => p.id}
          renderItem={({ item }) => <PlaceRow place={item} distanceKm={origin ? distanceKm(origin, item.coords) : undefined} />}
          ListHeaderComponent={rows.length ? <T v="label" color="textMuted">{t(origin && !stops.length ? 'mapCountNearest' : 'mapCount', { count: rows.length })}</T> : undefined}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          initialNumToRender={8}
          windowSize={7}
        />
      ) : (
        <View pointerEvents="box-none" style={styles.bottomWrap}>
          <View pointerEvents="box-none" style={styles.bottom}>
            <View pointerEvents="box-none" style={styles.tools}>
              <IconButton name={satellite ? 'earth' : 'earth-outline'} label={t('mapSatellite')} active={satellite} color={satellite ? c.green : undefined} onPress={() => setSatellite(!satellite)} />
              <IconButton
                name={regions ? 'layers' : 'layers-outline'} label={t('mapRegions')} active={regions} color={regions ? c.green : undefined}
                onPress={() => { setRegions(!regions); if (selectedDistrict) closeCard(); }}
              />
              <IconButton name="scan-outline" label={t('mapReset')} onPress={onReset} />
              <View>
                <IconButton name="locate" label={t(locating ? 'mapLocating' : 'mapLocate')} onPress={onLocate} color={locating ? 'transparent' : undefined} />
                {locating && <ActivityIndicator color={c.primary} style={StyleSheet.absoluteFill} pointerEvents="none" />}
              </View>
            </View>
            <View pointerEvents="box-none" onLayout={(e) => setCardHeight(e.nativeEvent.layout.height)}>
            {notice ? (
              <NoticeCard key={notice} kind={notice} onClose={() => setNotice(null)} />
            ) : selectedPlace ? (
              <PlaceCard key={selectedPlace.id} place={selectedPlace} visited={visited.has(selectedPlace.id)} stop={stopNumbers.get(selectedPlace.id)} onClose={closeCard} />
            ) : selectedDistrict ? (
              <DistrictCard key={selectedDistrict.id} id={selectedDistrict.id} name={selectedDistrict.name} visited={visited} onClose={closeCard} />
            ) : null}
            </View>
          </View>
        </View>
      )}

      <MapPanel
        filter={filter} onFilter={setFilter} results={results} list={list}
        onToggleList={() => { Keyboard.dismiss(); setList(!list); }}
        onPick={openPlace} onSubmit={onSubmit} route={route} onCloseRoute={() => { setRouteId(null); setSelection(null); }}
        onLayout={(e) => setPanelHeight(e.nativeEvent.layout.height)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  bottomWrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  bottom: { width: '100%', maxWidth: 700, padding: space.md, gap: space.md },
  tools: { alignSelf: 'flex-end', gap: space.sm },
  list: { width: '100%', maxWidth: 700, alignSelf: 'center', paddingHorizontal: space.lg, paddingBottom: space.xl, gap: space.sm },
});
