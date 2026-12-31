import { useRef, useState, type ComponentRef } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, TextInput, View, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card, Chip, Icon, IconButton, T, type IconName } from '@/components/ui';
import { CATEGORIES, categoryLabel } from '@/core/data';
import type { PlaceFilter } from '@/core/search';
import { fonts, radius, space, useTheme } from '@/core/theme';
import type { CityRoute, Place } from '@/core/types';
import { useT } from '@/i18n';

const FLAGS = [['onlyFree', 'free'], ['onlyMuzekart', 'muzekart'], ['onlyVisited', 'visited']] as const;

/** Search, filters, list toggle and the open route's banner, floating over the map. */
export function MapPanel({ filter, onFilter, results, list, onToggleList, onPick, onSubmit, route, onCloseRoute, onLayout }: {
  filter: PlaceFilter; onFilter: (f: PlaceFilter) => void; results: Place[]; list: boolean; onToggleList: () => void;
  onPick: (id: string) => void; onSubmit: () => void; route?: CityRoute; onCloseRoute: () => void; onLayout: (e: LayoutChangeEvent) => void;
}) {
  const c = useTheme();
  const { t, lang } = useT();
  const { top } = useSafeAreaInsets();
  const [focused, setFocused] = useState(false);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const search = filter.search ?? '';

  return (
    <View pointerEvents="box-none" onLayout={onLayout} style={[styles.panel, { paddingTop: top + space.sm }, list && { backgroundColor: c.bg }]}>
      <View style={styles.row}>
        <View style={[styles.search, { backgroundColor: c.surface, borderColor: c.border }]}>
          <Icon name="search" size={18} color={c.textMuted} />
          <TextInput
            // Uncontrolled, so fast typing is never overwritten while the map redraws.
            ref={input} defaultValue={search} onChangeText={(s) => onFilter({ ...filter, search: s })} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
            onSubmitEditing={onSubmit} placeholder={t('mapSearch')} accessibilityLabel={t('mapSearch')} placeholderTextColor={c.textMuted}
            returnKeyType="search" autoCorrect={false} maxFontSizeMultiplier={1.4} keyboardAppearance={c.dark ? 'dark' : 'light'}
            style={[styles.input, { color: c.text }]}
          />
          {!!search && (
            <Pressable accessibilityRole="button" accessibilityLabel={t('mapClearSearch')} onPress={() => { input.current?.clear(); onFilter({ ...filter, search: '' }); }} style={styles.clear}>
              <Icon name="close-circle" size={18} color={c.textMuted} />
            </Pressable>
          )}
        </View>
        <IconButton name={list ? 'map-outline' : 'list'} label={t(list ? 'mapShowMap' : 'mapShowList')} onPress={onToggleList} style={styles.toggle} />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={styles.chips} contentContainerStyle={styles.chipRow}>
        {FLAGS.map(([key, label]) => (
          <Chip key={key} label={t(label)} selected={!!filter[key]} onPress={() => onFilter({ ...filter, [key]: !filter[key] })} />
        ))}
        {CATEGORIES.map((x) => (
          <Chip
            key={x.id} label={categoryLabel(x.id, lang)} icon={x.icon as IconName} selected={filter.category === x.id}
            onPress={() => onFilter({ ...filter, category: filter.category === x.id ? null : x.id })}
          />
        ))}
      </ScrollView>

      {route && (
        <View style={styles.row}>
          <Card style={styles.banner}>
            <Icon name="trail-sign-outline" color={c.gold} />
            <View style={styles.flex}>
              <T v="label" numberOfLines={2}>{route.title}</T>
              <T v="small" color="textMuted">{t('mapStops', { count: route.placeIds.length })}. {t('mapRouteNote')}</T>
            </View>
            <IconButton name="close" label={t('mapCloseRoute')} onPress={onCloseRoute} />
          </Card>
        </View>
      )}

      {!results.length ? (
        <View style={styles.row}>
          <Card style={styles.banner}>
            <T v="label" style={styles.flex} accessibilityLiveRegion="polite">{t('mapNoResults')}</T>
            <Button title={t('mapClearFilters')} kind="secondary" onPress={() => onFilter({})} style={styles.flex} />
          </Card>
        </View>
      ) : focused && !list && search.trim() ? (
        <View style={styles.row}>
          <Card style={styles.suggestions}>
            {results.slice(0, 4).map((p) => (
              <Pressable
                key={p.id} accessibilityRole="button" onPress={() => { Keyboard.dismiss(); onPick(p.id); }}
                style={({ pressed }) => [styles.suggestion, pressed && { backgroundColor: c.surfaceAlt }]}
              >
                <T v="label" numberOfLines={1}>{p.name}</T>
                <T v="small" color="textMuted" numberOfLines={1}>{p.district} · {categoryLabel(p.category, lang)}</T>
              </Pressable>
            ))}
          </Card>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { position: 'absolute', top: 0, left: 0, right: 0, paddingBottom: space.sm, gap: space.sm, alignItems: 'center' },
  row: { flexDirection: 'row', gap: space.sm, width: '100%', maxWidth: 700, paddingHorizontal: space.lg },
  search: { flex: 1, flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingLeft: space.md, borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth },
  input: { flex: 1, minHeight: 48, paddingVertical: 0, paddingHorizontal: space.sm, fontFamily: fonts.medium, fontSize: 15 },
  clear: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  toggle: { width: 48, height: 48, borderRadius: 24 },
  chips: { flexGrow: 0, width: '100%', maxWidth: 700 },
  chipRow: { gap: space.sm, paddingHorizontal: space.lg },
  banner: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md },
  flex: { flex: 1 },
  suggestions: { flex: 1, padding: space.xs },
  suggestion: { minHeight: 48, justifyContent: 'center', paddingHorizontal: space.md, paddingVertical: space.xs, borderRadius: radius.sm },
});
