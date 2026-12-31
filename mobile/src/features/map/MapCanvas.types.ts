import type { Ref } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import type { Region } from 'react-native-maps';
import type { LatLng, Place } from '@/core/types';
import type { Cluster } from './geo';

export interface MapCanvasRef { animateToRegion: (region: Region, duration: number) => void }

/** The same map on both platforms: Apple Maps on iOS, MapLibre with OpenStreetMap data on Android. */
export interface MapCanvasProps {
  ref?: Ref<MapCanvasRef>;
  initialRegion: Region;
  satellite: boolean;
  /** Draw the district areas */
  regions: boolean;
  visited: ReadonlySet<string>;
  selectedPlace?: string;
  selectedDistrict?: string;
  /** Route stops in order, joined by a line */
  stops: Place[];
  stopNumbers: ReadonlyMap<string, number>;
  clusters: Cluster<Place>[];
  /** Places drawn on their own, above the clusters */
  pinned: Place[];
  showUser: boolean;
  /** Height covered by the card, so that the map's legal links stay visible */
  bottomInset: number;
  onLayout: (e: LayoutChangeEvent) => void;
  onReady: () => void;
  onPress: (at: LatLng) => void;
  onRegion: (region: Region) => void;
  onPlace: (id: string) => void;
  onCluster: (cluster: Cluster<Place>) => void;
}
