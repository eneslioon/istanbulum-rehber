import { router } from 'expo-router';
import { useCallback, useDeferredValue, useMemo, useRef, useState, type ComponentRef } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Chip, EmptyState, Icon, T, type IconName } from '@/components/ui';
import { CATEGORIES, categoryLabel, getPlaces } from '@/core/data';
import { distanceKm, filterPlaces } from '@/core/search';
import { useFavoriteSet, useVisitedSet } from '@/core/store';
import { fonts, radius, space, useTheme } from '@/core/theme';
import type { Place } from '@/core/types';
import { ExploreHero } from '@/features/explore/ExploreHero';
import { FilterSheet } from '@/features/explore/FilterSheet';
import { isFiltering, NO_FILTER, sheetFilterCount, type ExploreFilter } from '@/features/explore/logic';
import { PlaceRow } from '@/features/explore/PlaceRow';
import { useOrigin } from '@/features/explore/useOrigin';
import { useT } from '@/i18n';

const keyOf = (p: Place) => p.id;
const Gap = () => <View style={styles.gap} />;

export default function ExploreScreen() {
  const c = useTheme();
  const { t, lang } = useT();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<Place>>(null);
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ExploreFilter>(NO_FILTER);
  const [sheetOpen, setSheetOpen] = useState(false);
  const { origin, status, locate } = useOrigin();
  const visited = useVisitedSet();
  const favorites = useFavoriteSet();
  const query = useDeferredValue(search);

  const results = useMemo(
    () => filterPlaces(getPlaces(lang), { ...filter, search: query }, { visited, favorites, origin }),
    [lang, filter, query, visited, favorites, origin],
  );
  const toTop = () => listRef.current?.scrollToOffset({ offset: 0, animated: false });
  const change = (patch: ExploreFilter) => { setFilter((f) => ({ ...f, ...patch })); toTop(); };
  const type = (text: string) => { setSearch(text); toTop(); };
  const resetFilters = () => { setFilter(NO_FILTER); toTop(); };
  const clearSearch = () => { inputRef.current?.clear(); type(''); };
  const resetAll = () => { clearSearch(); resetFilters(); };
  const sortNearest = async () => { if (await locate()) change({ sort: 'nearest' }); };

  const renderItem = useCallback(
    ({ item }: { item: Place }) => <PlaceRow place={item} distanceKm={origin ? distanceKm(origin, item.coords) : undefined} />,
    [origin],
  );
  const active = sheetFilterCount(filter);
  const narrowed = !!search.trim() || isFiltering(filter);
  const district = filter.district;

  return (
    <View style={[styles.fill, { paddingTop: insets.top }]}>
      {/* Outside the list, so it stays put while scrolling and typing never loses focus. */}
      <View style={[styles.top, { borderBottomColor: c.border }]}>
        <View style={[styles.content, styles.searchRow]}>
          <View style={[styles.search, { backgroundColor: c.surface, borderColor: c.border }]}>
            <Icon name="search" size={18} color={c.textMuted} />
            <TextInput
              // Uncontrolled: a controlled value drops letters typed while a long list is rendering.
              ref={inputRef} onChangeText={type} placeholder={t('exploreSearch')} accessibilityLabel={t('exploreSearch')}
              placeholderTextColor={c.textMuted} returnKeyType="search" autoCorrect={false} autoCapitalize="none"
              maxFontSizeMultiplier={1.4} style={[styles.input, { color: c.text }]}
            />
            {!!search && (
              <Pressable accessibilityRole="button" accessibilityLabel={t('exploreClearSearch')} onPress={clearSearch} style={styles.clear}>
                <Icon name="close-circle" size={20} color={c.textMuted} />
              </Pressable>
            )}
          </View>
          <Pressable
            accessibilityRole="button" accessibilityLabel={active ? t('exploreFiltersA11y', { n: active }) : t('exploreFilters')}
            onPress={() => setSheetOpen(true)}
            style={({ pressed }) => [styles.filter, { backgroundColor: active ? c.primary : c.surface, borderColor: c.border }, pressed && styles.pressed]}
          >
            <Icon name="options-outline" color={active ? c.onPrimary : c.text} />
            {!!active && <T v="label" color="onPrimary">{active}</T>}
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.chips}>
          <Chip label={t('all')} selected={!filter.category} onPress={() => change({ category: null })} />
          {CATEGORIES.map((x) => (
            <Chip
              key={x.id} label={categoryLabel(x.id, lang)} icon={x.icon as IconName} selected={filter.category === x.id}
              onPress={() => change({ category: filter.category === x.id ? null : x.id })}
            />
          ))}
        </ScrollView>
      </View>
      <FlatList
        ref={listRef}
        data={results}
        keyExtractor={keyOf}
        renderItem={renderItem}
        ItemSeparatorComponent={Gap}
        contentContainerStyle={[styles.content, styles.list]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        initialNumToRender={8}
        ListHeaderComponent={
          <>
            {!narrowed && <ExploreHero visitedCount={visited.size} />}
            {district && (
              <Button
                kind="secondary" icon="location-outline" title={t('exploreDistrictPage', { name: district })} style={styles.district}
                onPress={() => router.push({ pathname: '/district/[id]', params: { id: district } })}
              />
            )}
            <View style={styles.results}>
              <T v="heading" accessibilityLiveRegion="polite" style={styles.fill}>{t('exploreResults', { n: results.length })}</T>
              {narrowed && <Chip label={t('exploreReset')} icon="refresh" onPress={resetAll} />}
            </View>
          </>
        }
        ListEmptyComponent={
          <EmptyState icon="search-outline" title={t('exploreEmpty')} text={t('exploreEmptyText')} action={<Button title={t('exploreReset')} onPress={resetAll} />} />
        }
      />
      <FilterSheet
        visible={sheetOpen} onClose={() => setSheetOpen(false)} filter={filter} onChange={change} onReset={resetFilters}
        onNearest={sortNearest} originStatus={status} count={results.length}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { width: '100%', maxWidth: 700, alignSelf: 'center', paddingHorizontal: space.lg },
  top: { gap: space.md, paddingVertical: space.md, borderBottomWidth: StyleSheet.hairlineWidth },
  searchRow: { flexDirection: 'row', gap: space.sm },
  search: { flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', paddingLeft: space.lg, gap: space.sm, borderRadius: radius.pill, borderWidth: 1 },
  input: { flex: 1, minHeight: 46, paddingVertical: 0, paddingRight: space.sm, fontFamily: fonts.body, fontSize: 15 },
  clear: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  filter: { minWidth: 48, minHeight: 48, paddingHorizontal: space.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.xs, borderRadius: radius.pill, borderWidth: 1 },
  chips: { paddingHorizontal: space.lg, gap: space.sm },
  list: { paddingTop: space.md, paddingBottom: space.xxl },
  gap: { height: space.sm },
  district: { marginBottom: space.sm },
  results: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: space.sm, marginBottom: space.xs },
  pressed: { opacity: 0.7 },
});
