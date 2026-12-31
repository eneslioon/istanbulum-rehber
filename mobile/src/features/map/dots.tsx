import { StyleSheet, Text, View } from 'react-native';
import { Icon, type IconName } from '@/components/ui';
import { CATEGORIES } from '@/core/data';
import { districtProgress } from '@/core/progress';
import { fonts, useTheme } from '@/core/theme';
import type { Place } from '@/core/types';
import { useT } from '@/i18n';

const ICONS = Object.fromEntries(CATEGORIES.map((x) => [x.id, x.icon])) as Record<string, IconName>;

export type PlaceDotProps = { place: Place; visited: boolean; selected: boolean; /** 1-based position on the open route */ stop?: number };

export function usePlaceLabel(place: Place, visited: boolean, stop?: number) {
  const { t } = useT();
  return [stop && t('mapStop', { n: stop }), place.name, visited && t('mapVisitedDone')].filter(Boolean).join(', ');
}
export function useClusterLabel(count: number, visited: number) {
  return useT().t('mapCluster', { count, visited });
}

export function PlaceDot({ place, visited, selected, stop }: PlaceDotProps) {
  const c = useTheme();
  const ink = c.dark ? c.onPrimary : c.text;
  const bg = visited ? c.greenFill : stop ? c.goldFill : c.primary;
  const fg = visited || stop ? ink : c.onPrimary;
  const size = selected ? 42 : stop ? 34 : 30;
  return (
    <>
      <View style={[styles.dot, { width: size, height: size, borderRadius: size / 2, backgroundColor: bg, borderColor: selected ? c.goldFill : c.surface, borderWidth: selected ? 3 : 2 }]}>
        {stop ? (
          <Text allowFontScaling={false} style={[styles.number, { color: fg }]}>{stop}</Text>
        ) : (
          <Icon name={ICONS[place.category]} size={selected ? 20 : 15} color={fg} />
        )}
      </View>
      {visited && (
        <View style={[styles.check, { backgroundColor: c.surface }]}>
          <Icon name="checkmark-circle" size={15} color={c.green} />
        </View>
      )}
    </>
  );
}

export function ClusterDot({ count, visited }: { count: number; visited: number }) {
  const c = useTheme();
  const done = visited === count;
  const size = count > 40 ? 44 : count > 9 ? 40 : 35;
  return (
    <View style={[styles.dot, { width: size, height: size, borderRadius: size / 2, borderWidth: 3, backgroundColor: done ? c.greenFill : c.surface, borderColor: visited ? c.greenFill : c.primary }]}>
      <Text allowFontScaling={false} style={[styles.number, { color: done && c.dark ? c.onPrimary : c.text }]}>{count}</Text>
    </View>
  );
}

/** The fill gets greener as more of the district's places are visited. */
export function districtStyle(id: string, visited: ReadonlySet<string>, active: boolean, satellite: boolean, c: ReturnType<typeof useTheme>) {
  const { count, pct } = districtProgress(id, visited);
  const idle = satellite ? '#ffffff' : c.primary;
  return {
    fill: count ? c.greenFill : idle,
    fillOpacity: count ? 0.16 + (pct / 100) * 0.44 : active ? 0.12 : 0.04,
    stroke: active ? c.goldFill : count ? c.greenFill : idle,
    strokeOpacity: active ? 1 : count ? 0.9 : 0.4,
    width: active ? 3 : count ? 1.8 : 1,
  };
}

const styles = StyleSheet.create({
  dot: { alignItems: 'center', justifyContent: 'center' },
  number: { fontFamily: fonts.bold, fontSize: 14 },
  check: { position: 'absolute', top: 2, right: 2, width: 15, height: 15, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
});
