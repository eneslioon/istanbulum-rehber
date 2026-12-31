import { useMemo, type ReactNode } from 'react';
import { Linking, Modal, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Chip, IconButton, T } from '@/components/ui';
import { DISTRICTS } from '@/core/data';
import type { SortKey } from '@/core/search';
import { radius, space, useTheme } from '@/core/theme';
import { useT, type StringKey } from '@/i18n';
import type { ExploreFilter } from './logic';
import type { OriginStatus } from './useOrigin';

const SORTS: { id: SortKey; label: StringKey }[] = [
  { id: 'featured', label: 'exploreSortFeatured' },
  { id: 'nearest', label: 'exploreSortNearest' },
  { id: 'rating', label: 'exploreSortRating' },
  { id: 'unvisited', label: 'exploreSortUnvisited' },
];
const TOGGLES: { id: 'onlyFree' | 'onlyMuzekart' | 'onlyUnvisited' | 'onlyFavorites'; label: StringKey }[] = [
  { id: 'onlyFree', label: 'free' },
  { id: 'onlyMuzekart', label: 'muzekart' },
  { id: 'onlyUnvisited', label: 'exploreOnlyUnvisited' },
  { id: 'onlyFavorites', label: 'exploreOnlyFavorites' },
];

interface Props {
  visible: boolean;
  onClose: () => void;
  filter: ExploreFilter;
  onChange: (patch: ExploreFilter) => void;
  onReset: () => void;
  /** Sorting by distance needs a location first, so the screen handles it. */
  onNearest: () => void;
  originStatus: OriginStatus;
  count: number;
}

export function FilterSheet({ visible, onClose, filter, onChange, onReset, onNearest, originStatus, count }: Props) {
  const c = useTheme();
  const { t, lang } = useT();
  const insets = useSafeAreaInsets();
  const sides = useMemo(() => {
    const sorted = [...DISTRICTS].sort((a, b) => a.name.localeCompare(b.name, 'tr'));
    return [
      { label: 'exploreEurope' as const, list: sorted.filter((d) => d.side === 'Avrupa') },
      { label: 'exploreAsia' as const, list: sorted.filter((d) => d.side === 'Anadolu') },
    ];
  }, []);
  const locating = originStatus === 'loading';

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" allowSwipeDismissal onRequestClose={onClose}>
      <View style={[styles.fill, { backgroundColor: c.bg, paddingTop: Platform.OS === 'ios' ? 0 : insets.top }]}>
        <View style={[styles.bar, styles.content]}>
          <T v="title" style={styles.fill}>{t('exploreFilters')}</T>
          <IconButton name="close" label={t('close')} onPress={onClose} />
        </View>
        <ScrollView contentContainerStyle={[styles.content, styles.scroll]}>
          <Group title={t('exploreSort')}>
            {SORTS.map((s) => (
              <Chip
                key={s.id} label={s.id === 'nearest' && locating ? t('exploreLocating') : t(s.label)}
                selected={(filter.sort ?? 'featured') === s.id}
                onPress={() => (s.id === 'nearest' ? onNearest() : onChange({ sort: s.id }))}
              />
            ))}
          </Group>
          {(originStatus === 'denied' || originStatus === 'unavailable') && (
            <View accessibilityLiveRegion="polite" style={[styles.notice, { backgroundColor: c.goldSoft }]}>
              <T v="label">{t(originStatus === 'denied' ? 'exploreLocationDenied' : 'exploreLocationFailed')}</T>
              {originStatus === 'denied' && <Button kind="secondary" title={t('openSettings')} onPress={() => Linking.openSettings()} />}
            </View>
          )}
          <Group title={t('exploreShow')}>
            {TOGGLES.map((x) => (
              <Chip key={x.id} label={t(x.label)} selected={!!filter[x.id]} onPress={() => onChange({ [x.id]: !filter[x.id] })} />
            ))}
          </Group>
          <Group title={t('exploreDistrict')}>
            <Chip label={t('exploreAllDistricts')} selected={!filter.district} onPress={() => onChange({ district: null })} />
          </Group>
          {sides.map((s) => (
            <Group key={s.label} title={t(s.label)} minor>
              {s.list.map((d) => (
                <Chip key={d.id} label={d.name} selected={filter.district === d.id} onPress={() => onChange({ district: filter.district === d.id ? null : d.id })} />
              ))}
            </Group>
          ))}
        </ScrollView>
        <View style={[styles.footer, { borderTopColor: c.border, backgroundColor: c.surface, paddingBottom: Math.max(insets.bottom, space.lg) }]}>
          <View style={[styles.content, styles.footerRow]}>
            <Button kind="secondary" title={t('exploreReset')} onPress={onReset} />
            <Button style={styles.fill} title={count ? t('exploreShowResults', { n: count.toLocaleString(lang) }) : t('exploreNoResults')} onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

function Group({ title, minor, children }: { title: string; minor?: boolean; children: ReactNode }) {
  return (
    <View style={styles.group}>
      <T v={minor ? 'label' : 'heading'} color={minor ? 'textMuted' : 'text'} accessibilityRole="header">{title}</T>
      <View style={styles.wrap}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { width: '100%', maxWidth: 700, alignSelf: 'center', paddingHorizontal: space.lg },
  bar: { flexDirection: 'row', alignItems: 'center', paddingVertical: space.lg },
  scroll: { gap: space.xl, paddingBottom: space.xxl },
  group: { gap: space.md },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  notice: { padding: space.lg, borderRadius: radius.md, gap: space.md },
  footer: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: space.md },
  footerRow: { flexDirection: 'row', gap: space.md },
});
