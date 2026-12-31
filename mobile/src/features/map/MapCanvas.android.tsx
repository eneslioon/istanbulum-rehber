import { Camera, GeoJSONSource, Layer, Map as MapLibreMap, Marker, UserLocation, type CameraRef, type MapProps } from '@maplibre/maplibre-react-native';
import { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import type { Region } from 'react-native-maps';
import { useTheme } from '@/core/theme';
import type { LatLng, Place } from '@/core/types';
import { DISTRICT_SHAPES, hitTest, type Cluster } from './geo';
import { ClusterDot, PlaceDot, districtStyle, useClusterLabel, usePlaceLabel } from './dots';
import type { MapCanvasProps } from './MapCanvas.types';

/** Google Maps needs an API key on Android; these sources need none. */
const STYLE = { light: 'https://tiles.openfreemap.org/styles/liberty', dark: 'https://tiles.openfreemap.org/styles/dark' };
const SATELLITE: MapProps['mapStyle'] = {
  version: 8,
  sources: {
    esri: {
      type: 'raster', tileSize: 256, maxzoom: 18,
      tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
      attribution: 'Tiles © Esri, Maxar, Earthstar Geographics',
    },
  },
  layers: [{ id: 'esri', type: 'raster', source: 'esri' }],
};

type Scheme = keyof typeof STYLE;
const plain = (color: string): MapProps['mapStyle'] => ({
  version: 8, sources: {}, layers: [{ id: 'background', type: 'background', paint: { 'background-color': color } }],
});
const downloaded: Partial<Record<Scheme, MapProps['mapStyle']>> = {};

/**
 * MapLibre draws nothing at all until its style has loaded. So the map starts on a plain background, where districts
 * and places work offline, and switches to streets as soon as the style can be downloaded.
 */
function useStreets(scheme: Scheme) {
  const [, refresh] = useState(0);
  useEffect(() => {
    if (downloaded[scheme]) return;
    let stopped = false;
    let retry: ReturnType<typeof setTimeout> | undefined;
    const load = async () => {
      try {
        const res = await fetch(STYLE[scheme]);
        if (!res.ok) throw new Error(String(res.status));
        downloaded[scheme] = await res.json();
        if (!stopped) refresh((n) => n + 1);
      } catch {
        if (!stopped) retry = setTimeout(load, 10_000);
      }
    };
    load();
    return () => { stopped = true; clearTimeout(retry); };
  }, [scheme]);
  return downloaded[scheme];
}

/** Size of a marker's touch area */
const HIT = 46;
const lngLat = ([lat, lng]: LatLng): [number, number] => [lng, lat];
/** MapLibre counts zoom levels in 512 px tiles. */
const cameraOf = (r: Region, width: number) => ({
  center: lngLat([r.latitude, r.longitude]),
  zoom: Math.log2((360 * width) / 512 / r.longitudeDelta),
});

export function MapCanvas({
  ref, initialRegion, satellite, regions, visited, selectedPlace, selectedDistrict, stops, stopNumbers, clusters, pinned,
  showUser, bottomInset, onLayout, onReady, onPress, onRegion, onPlace, onCluster,
}: MapCanvasProps) {
  const c = useTheme();
  const streets = useStreets(c.dark ? 'dark' : 'light');
  const offline = useMemo(() => plain(c.surfaceAlt), [c.surfaceAlt]);
  const camera = useRef<CameraRef>(null);
  const width = useRef(0);
  const region = useRef(initialRegion);
  const pressedAt = useRef(0);
  const [start, setStart] = useState<ReturnType<typeof cameraOf> | null>(null);
  useImperativeHandle(ref, () => ({
    animateToRegion: (region, duration) => camera.current?.easeTo({ ...cameraOf(region, width.current), duration }),
  }), []);

  /** One tap can arrive both through the marker's own view and through the map. */
  const once = (action: () => void) => {
    if (Date.now() - pressedAt.current < 300) return;
    pressedAt.current = Date.now();
    action();
  };
  const pressPlace = (id: string) => once(() => onPlace(id));
  const pressCluster = (cl: Cluster<Place>) => once(() => (cl.items.length > 1 ? onCluster(cl) : onPlace(cl.id)));
  /** MapLibre reports most marker taps as taps on the map, so the marker under the finger is looked up here. */
  const pressMap = (at: LatLng) => {
    const pin = hitTest(pinned, (p) => p.coords, at, region.current, width.current, HIT / 2);
    if (pin) return pressPlace(pin.id);
    const cluster = hitTest(clusters, (cl) => cl.center, at, region.current, width.current, HIT / 2);
    if (cluster) return pressCluster(cluster);
    once(() => onPress(at));
  };

  const districts = useMemo<GeoJSON.FeatureCollection>(() => ({
    type: 'FeatureCollection',
    features: DISTRICT_SHAPES.map(({ id, rings }) => {
      const { fill, fillOpacity, stroke, strokeOpacity, width: line } = districtStyle(id, visited, id === selectedDistrict, satellite, c);
      return {
        type: 'Feature', properties: { fill, fillOpacity, stroke, strokeOpacity, line, order: id === selectedDistrict ? 1 : 0 },
        geometry: { type: 'MultiPolygon', coordinates: rings.map((r) => [r.map(lngLat)]) },
      };
    }),
  }), [visited, selectedDistrict, satellite, c]);
  const line = useMemo<GeoJSON.Feature>(() => ({
    type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: stops.map((p) => lngLat(p.coords)) },
  }), [stops]);

  return (
    <MapLibreMap
      style={styles.fill}
      mapStyle={satellite ? SATELLITE : streets ?? offline}
      // A texture is clipped and layered like any other view.
      androidView="texture"
      touchRotate={false}
      touchPitch={false}
      compass={false}
      logo={false}
      attribution
      attributionPosition={{ bottom: bottomInset + 8, left: 8 }}
      onLayout={(e) => {
        const w = e.nativeEvent.layout.width;
        if (w) {
          width.current = w;
          setStart((s) => s ?? cameraOf(initialRegion, w));
        }
        onLayout(e);
      }}
      onDidFinishLoadingMap={onReady}
      onPress={(e) => pressMap([e.nativeEvent.lngLat[1], e.nativeEvent.lngLat[0]])}
      onRegionDidChange={(e) => {
        const { center, bounds: [w, s, east, n] } = e.nativeEvent;
        region.current = { latitude: center[1], longitude: center[0], latitudeDelta: n - s, longitudeDelta: east - w };
        onRegion(region.current);
      }}
    >
      {start && <Camera ref={camera} initialViewState={start} minZoom={6} maxZoom={19} />}
      {regions && (
        <GeoJSONSource id="districts" data={districts}>
          <Layer id="district-fill" type="fill" style={{ fillColor: ['get', 'fill'], fillOpacity: ['get', 'fillOpacity'] }} />
          <Layer
            id="district-line" type="line"
            style={{ lineColor: ['get', 'stroke'], lineOpacity: ['get', 'strokeOpacity'], lineWidth: ['get', 'line'], lineSortKey: ['get', 'order'], lineJoin: 'round' }}
          />
        </GeoJSONSource>
      )}
      {stops.length > 1 && (
        <GeoJSONSource id="route" data={line}>
          <Layer id="route-line" type="line" style={{ lineColor: c.goldFill, lineWidth: 4, lineDasharray: [2.5, 2], lineJoin: 'round' }} />
        </GeoJSONSource>
      )}
      {showUser && <UserLocation accuracy />}
      {clusters.map((cl) =>
        cl.items.length > 1 ? (
          <ClusterPin key={cl.id} cluster={cl} visited={cl.items.filter((p) => visited.has(p.id)).length} onPress={pressCluster} />
        ) : (
          <PlacePin key={cl.id} place={cl.items[0]} visited={visited.has(cl.id)} selected={false} onPress={pressPlace} />
        ),
      )}
      {pinned.map((p) => (
        <PlacePin key={`pin-${p.id}`} place={p} visited={visited.has(p.id)} selected={p.id === selectedPlace} stop={stopNumbers.get(p.id)} onPress={pressPlace} />
      ))}
    </MapLibreMap>
  );
}

type PlacePinProps = { place: Place; visited: boolean; selected: boolean; stop?: number; onPress: (id: string) => void };
function PlacePin({ onPress, ...dot }: PlacePinProps) {
  const label = usePlaceLabel(dot.place, dot.visited, dot.stop);
  return (
    <Marker lngLat={lngLat(dot.place.coords)} onPress={() => onPress(dot.place.id)}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} style={styles.hit} onPress={() => onPress(dot.place.id)}>
        <PlaceDot {...dot} />
      </Pressable>
    </Marker>
  );
}

function ClusterPin({ cluster, visited, onPress }: { cluster: Cluster<Place>; visited: number; onPress: (c: Cluster<Place>) => void }) {
  const label = useClusterLabel(cluster.items.length, visited);
  return (
    <Marker lngLat={lngLat(cluster.center)} onPress={() => onPress(cluster)}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} style={styles.hit} onPress={() => onPress(cluster)}>
        <ClusterDot count={cluster.items.length} visited={visited} />
      </Pressable>
    </Marker>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  hit: { width: HIT, height: HIT, alignItems: 'center', justifyContent: 'center' },
});
