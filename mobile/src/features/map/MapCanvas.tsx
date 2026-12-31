import { useImperativeHandle, useRef } from 'react';
import { StyleSheet } from 'react-native';
import MapView, { Polyline } from 'react-native-maps';
import { useTheme } from '@/core/theme';
import { toCoord } from './geo';
import { ClusterMarker, DistrictLayer, PlaceMarker } from './layers';
import type { MapCanvasProps } from './MapCanvas.types';

export function MapCanvas({
  ref, initialRegion, satellite, regions, visited, selectedPlace, selectedDistrict, stops, stopNumbers, clusters, pinned,
  showUser, bottomInset, onLayout, onReady, onPress, onRegion, onPlace, onCluster,
}: MapCanvasProps) {
  const c = useTheme();
  const map = useRef<MapView>(null);
  useImperativeHandle(ref, () => ({ animateToRegion: (region, duration) => map.current?.animateToRegion(region, duration) }), []);
  // Apple requires its logo and legal link to stay visible, so they move above the card.
  const insets = { top: 0, right: 0, bottom: bottomInset, left: 0 };
  return (
    <MapView
      ref={map}
      style={styles.fill}
      initialRegion={initialRegion}
      mapType={satellite ? 'hybrid' : 'standard'}
      userInterfaceStyle={c.dark ? 'dark' : 'light'}
      appleLogoInsets={insets}
      legalLabelInsets={insets}
      rotateEnabled={false}
      pitchEnabled={false}
      moveOnMarkerPress={false}
      showsPointsOfInterests={false}
      showsUserLocation={showUser}
      onLayout={onLayout}
      onMapReady={onReady}
      onPress={(e) => {
        const { latitude, longitude } = e.nativeEvent.coordinate;
        if (e.nativeEvent.action !== 'marker-press') onPress([latitude, longitude]);
      }}
      onRegionChangeComplete={onRegion}
    >
      {regions && <DistrictLayer visited={visited} selected={selectedDistrict} satellite={satellite} />}
      {stops.length > 1 && (
        <Polyline coordinates={stops.map((p) => toCoord(p.coords))} strokeColor={c.goldFill} strokeWidth={4} lineDashPattern={[10, 8]} zIndex={3} />
      )}
      {clusters.map((cl) =>
        cl.items.length > 1 ? (
          <ClusterMarker key={cl.id} cluster={cl} visited={cl.items.filter((p) => visited.has(p.id)).length} onPress={onCluster} />
        ) : (
          <PlaceMarker key={cl.id} place={cl.items[0]} visited={visited.has(cl.id)} selected={false} onPress={onPlace} />
        ),
      )}
      {pinned.map((p) => (
        <PlaceMarker key={p.id} place={p} visited={visited.has(p.id)} selected={p.id === selectedPlace} stop={stopNumbers.get(p.id)} onPress={onPlace} />
      ))}
    </MapView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
