import type { Region } from 'react-native-maps';
import { DISTRICTS } from '@/core/data';
import type { LatLng } from '@/core/types';

export interface Size { width: number; height: number }
export interface Padding { top: number; right: number; bottom: number; left: number }
export interface Cluster<P> { id: string; center: LatLng; items: P[] }
type Point = { id: string; coords: LatLng };

const rad = Math.PI / 180;
export const toCoord = ([latitude, longitude]: LatLng) => ({ latitude, longitude });

function segmentDistance([y, x]: LatLng, [y1, x1]: LatLng, [y2, x2]: LatLng) {
  // Longitude degrees are shorter than latitude degrees at Istanbul's latitude.
  const k = Math.cos(41 * rad);
  const dx = (x2 - x1) * k, dy = y2 - y1, px = (x - x1) * k, py = y - y1;
  const len = dx * dx + dy * dy;
  const s = len ? Math.max(0, Math.min(1, (px * dx + py * dy) / len)) : 0;
  return Math.hypot(px - s * dx, py - s * dy);
}

/** Douglas-Peucker; `tolerance` is in degrees of latitude. Keeps both end points. */
export function simplify(ring: LatLng[], tolerance: number): LatLng[] {
  if (ring.length < 3) return ring;
  const keep = new Set([0, ring.length - 1]);
  const stack: [number, number][] = [[0, ring.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    let far = -1, max = tolerance;
    for (let i = a + 1; i < b; i++) {
      const d = segmentDistance(ring[i], ring[a], ring[b]);
      if (d > max) { max = d; far = i; }
    }
    if (far > 0) {
      keep.add(far);
      stack.push([a, far], [far, b]);
    }
  }
  return ring.filter((_, i) => keep.has(i));
}

/** About 40 m: invisible at the zoom levels where a whole district is on screen. */
const TOLERANCE = 0.00035;
export const DISTRICT_SHAPES = DISTRICTS.map((d) => {
  // Islets that collapse to a line are dropped.
  const rings = d.rings.map((r) => simplify(r, TOLERANCE)).filter((r) => r.length > 3);
  return { id: d.id, rings, polygons: rings.map((r) => r.map(toCoord)) };
});

export function inRing([lat, lng]: LatLng, ring: LatLng[]) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [y1, x1] = ring[i], [y2, x2] = ring[j];
    if (y1 > lat !== y2 > lat && lng < ((x2 - x1) * (lat - y1)) / (y2 - y1) + x1) inside = !inside;
  }
  return inside;
}
export const districtAt = (p: LatLng) => DISTRICT_SHAPES.find((d) => d.rings.some((r) => inRing(p, r)))?.id;

export const zoomOf = (longitudeDelta: number, width: number) => Math.log2((360 * width) / 256 / longitudeDelta);
export const deltaOf = (zoom: number, width: number) => (360 * width) / 256 / 2 ** zoom;

/** Region that shows every point inside the part of the map the overlays leave free. */
export function fitRegion(points: LatLng[], { width, height }: Size, pad: Padding, minLongitudeDelta: number): Region {
  let [s, w] = points[0], [n, e] = points[0];
  for (const [lat, lng] of points) {
    s = Math.min(s, lat); n = Math.max(n, lat); w = Math.min(w, lng); e = Math.max(e, lng);
  }
  const lat = (s + n) / 2;
  const k = Math.cos(lat * rad);
  const freeW = Math.max(80, width - pad.left - pad.right);
  const freeH = Math.max(80, height - pad.top - pad.bottom);
  const perPt = Math.max((e - w) / freeW, (n - s) / k / freeH, minLongitudeDelta / width);
  return {
    latitude: lat + (pad.top + freeH / 2 - height / 2) * perPt * k,
    longitude: (w + e) / 2 - (pad.left + freeW / 2 - width / 2) * perPt,
    latitudeDelta: perPt * k * height,
    longitudeDelta: perPt * width,
  };
}

/** The item drawn closest to a tap, if one lies within `radius` points of it on screen. */
export function hitTest<T>(items: T[], coordsOf: (item: T) => LatLng, at: LatLng, region: Region, width: number, radius: number): T | undefined {
  const perPt = region.longitudeDelta / width;
  const k = Math.cos(at[0] * rad);
  let best: T | undefined;
  let min = radius;
  for (const item of items) {
    const [lat, lng] = coordsOf(item);
    const d = Math.hypot((lng - at[1]) / perPt, (lat - at[0]) / k / perPt);
    if (d <= min) { min = d; best = item; }
  }
  return best;
}

export const CLUSTER_RADIUS = 54;
/** From this zoom on every place has its own marker. */
export const SINGLES_ZOOM = 16.5;
/** Half steps, so small zoom changes do not regroup the markers. */
export const clusterZoom = (region: Region, width: number) => Math.floor(zoomOf(region.longitudeDelta, width) * 2) / 2;

/** Groups points closer than CLUSTER_RADIUS on screen. Depends on zoom only, so panning never regroups. */
export function clusterPoints<P extends Point>(points: P[], zoom: number): Cluster<P>[] {
  if (zoom >= SINGLES_ZOOM) return points.map((p) => ({ id: p.id, center: p.coords, items: [p] }));
  const world = 256 * 2 ** zoom;
  const cells = new Map<string, number[]>();
  const px = points.map(({ coords: [lat, lng] }) => {
    const sin = Math.sin(lat * rad);
    return [((lng + 180) / 360) * world, (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * world];
  });
  const cell = (v: number) => Math.floor(v / CLUSTER_RADIUS);
  px.forEach(([x, y], i) => {
    const key = `${cell(x)}:${cell(y)}`;
    const list = cells.get(key);
    if (list) list.push(i);
    else cells.set(key, [i]);
  });
  const used = new Set<number>();
  const out: Cluster<P>[] = [];
  px.forEach(([x, y], i) => {
    if (used.has(i)) return;
    const items: P[] = [];
    for (let cx = cell(x) - 1; cx <= cell(x) + 1; cx++)
      for (let cy = cell(y) - 1; cy <= cell(y) + 1; cy++)
        for (const j of cells.get(`${cx}:${cy}`) ?? [])
          if (!used.has(j) && Math.hypot(px[j][0] - x, px[j][1] - y) <= CLUSTER_RADIUS) {
            used.add(j);
            items.push(points[j]);
          }
    const mean = (k: 0 | 1) => items.reduce((sum, p) => sum + p.coords[k], 0) / items.length;
    out.push({ id: items.length > 1 ? `${points[i].id}+${items.length}` : points[i].id, center: [mean(0), mean(1)], items });
  });
  return out;
}

/** Clusters on screen, plus half a screen around it so short pans show no gaps. */
export const visibleClusters = <P>(clusters: Cluster<P>[], r: Region) =>
  clusters.filter(({ center: [lat, lng] }) => Math.abs(lat - r.latitude) <= r.latitudeDelta && Math.abs(lng - r.longitude) <= r.longitudeDelta);
