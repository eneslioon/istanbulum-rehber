// Apple Maps layers. react-native-maps is not in the Android build: Android code must import ./dots instead.
import { memo, useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Marker, Polygon } from 'react-native-maps';
import { useTheme } from '@/core/theme';
import type { LatLng, Place } from '@/core/types';
import { ClusterDot, PlaceDot, districtStyle, useClusterLabel, usePlaceLabel, type PlaceDotProps } from './dots';
import { DISTRICT_SHAPES, toCoord, type Cluster } from './geo';

const alpha = (hex: string, a: number) => hex + Math.round(a * 255).toString(16).padStart(2, '0');

/**
 * Android draws a marker as a bitmap and copies the view again only while tracksViewChanges is on.
 * It stays on briefly after mount and after each change of `look`, then goes off to keep panning smooth.
 */
function useTracking(look: string) {
  const [settled, setSettled] = useState<string | null>(null);
  useEffect(() => {
    const id = setTimeout(() => setSettled(look), 700);
    return () => clearTimeout(id);
  }, [look]);
  return settled !== look;
}

function Pin({ coords, look, label, onPress, zIndex, children }: {
  coords: LatLng; look: string; label: string; onPress: () => void; zIndex: number; children: ReactNode;
}) {
  const tracks = useTracking(look);
  return (
    <Marker coordinate={toCoord(coords)} anchor={{ x: 0.5, y: 0.5 }} onPress={onPress} tracksViewChanges={tracks} zIndex={zIndex} accessibilityLabel={label}>
      <View collapsable={false} accessible accessibilityRole="button" accessibilityLabel={label} style={styles.hit}>{children}</View>
    </Marker>
  );
}

export const PlaceMarker = memo(function PlaceMarker({ onPress, ...dot }: PlaceDotProps & { onPress: (id: string) => void }) {
  const c = useTheme();
  const { place, visited, selected, stop } = dot;
  const label = usePlaceLabel(place, visited, stop);
  return (
    <Pin
      coords={place.coords} look={`${visited}${selected}${stop}${c.dark}`} label={label}
      onPress={() => onPress(place.id)} zIndex={selected ? 1000 : stop ? 500 - stop : 10}
    >
      <PlaceDot {...dot} />
    </Pin>
  );
});

export const ClusterMarker = memo(function ClusterMarker({ cluster, visited, onPress }: {
  cluster: Cluster<Place>; visited: number; onPress: (c: Cluster<Place>) => void;
}) {
  const c = useTheme();
  const count = cluster.items.length;
  const label = useClusterLabel(count, visited);
  return (
    <Pin coords={cluster.center} look={`${count}/${visited}${c.dark}`} label={label} onPress={() => onPress(cluster)} zIndex={20 + count}>
      <ClusterDot count={count} visited={visited} />
    </Pin>
  );
});

/** Taps are resolved by the map itself. */
export const DistrictLayer = memo(function DistrictLayer({ visited, selected, satellite }: {
  visited: ReadonlySet<string>; selected?: string; satellite: boolean;
}) {
  const c = useTheme();
  return DISTRICT_SHAPES.flatMap(({ id, polygons }) => {
    const active = id === selected;
    const s = districtStyle(id, visited, active, satellite, c);
    return polygons.map((coordinates, i) => (
      <Polygon
        key={`${id}-${i}`} coordinates={coordinates} tappable={false}
        fillColor={alpha(s.fill, s.fillOpacity)} strokeColor={alpha(s.stroke, s.strokeOpacity)} strokeWidth={s.width} zIndex={active ? 2 : 1}
      />
    ));
  });
});

const styles = StyleSheet.create({
  hit: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center' },
});
