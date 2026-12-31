import { router } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, PlaceImage, T, Tag } from '@/components/ui';
import { categoryLabel } from '@/core/data';
import { formatKm } from '@/core/search';
import { useApp } from '@/core/store';
import { radius, space, useTheme } from '@/core/theme';
import type { Lang, Place } from '@/core/types';
import { useT } from '@/i18n';
import { toggleVisited } from './visit';

/** Turkish uses a decimal comma. */
export const decimal = (s: string, lang: Lang) => (lang === 'tr' ? s.replace('.', ',') : s);

export const PlaceRow = memo(function PlaceRow({ place, distanceKm }: { place: Place; distanceKm?: number }) {
  const c = useTheme();
  const { t, lang } = useT();
  const visited = useApp((s) => !!s.visited[place.id]);
  const favorite = useApp((s) => s.favorites.includes(place.id));
  const rating = decimal(place.googleRating.toFixed(1), lang);
  const distance = distanceKm === undefined ? undefined : decimal(formatKm(distanceKm), lang);
  const label = [
    place.name, place.district, categoryLabel(place.category, lang), t('exploreRatingA11y', { rating }),
    place.isFree && t('free'), place.muzekartValid && t('muzekart'), distance, visited && t('visited'), favorite && t('exploreFavorite'),
  ].filter(Boolean).join(', ');

  // The check is a sibling of the main button, not a child, so screen readers reach both.
  return (
    <View style={[styles.row, { backgroundColor: c.surface, borderColor: c.border }]}>
      <Pressable
        accessibilityRole="button" accessibilityLabel={label}
        onPress={() => router.push({ pathname: '/place/[id]', params: { id: place.id } })}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <PlaceImage place={place} style={styles.thumb} iconSize={28} />
        <View style={styles.body}>
          <T v="label" numberOfLines={2}>{place.name}</T>
          <T v="small" color="textMuted" numberOfLines={1}>{place.district} · {categoryLabel(place.category, lang)}</T>
          <View style={styles.meta}>
            <View style={styles.inline}>
              <Icon name="star" size={12} color={c.goldFill} />
              <T v="small">{rating}</T>
            </View>
            {distance && (
              <View style={styles.inline}>
                <Icon name="navigate-outline" size={12} color={c.textMuted} />
                <T v="small" color="textMuted">{distance}</T>
              </View>
            )}
            {favorite && <Icon name="heart" size={13} color={c.danger} />}
            {place.isFree && <Tag label={t('free')} tone="green" />}
            {place.muzekartValid && <Tag label={t('muzekart')} tone="gold" />}
          </View>
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="checkbox" accessibilityState={{ checked: visited }} accessibilityLabel={`${t('markVisited')}: ${place.name}`}
        onPress={() => toggleVisited(place.id)}
        style={({ pressed }) => [styles.check, pressed && styles.pressed]}
      >
        <Icon name={visited ? 'checkmark-circle' : 'ellipse-outline'} size={26} color={visited ? c.green : c.textMuted} />
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.sm },
  thumb: { width: 84, height: 84, borderRadius: radius.sm },
  body: { flex: 1, gap: space.xs },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space.sm, rowGap: space.xs },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  check: { width: 48, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
});
