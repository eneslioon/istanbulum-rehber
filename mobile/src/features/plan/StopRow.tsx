import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, IconButton, PlaceImage, T } from '@/components/ui';
import { categoryLabel } from '@/core/data';
import { useApp } from '@/core/store';
import { radius, space, useTheme } from '@/core/theme';
import type { Place } from '@/core/types';
import { useT } from '@/i18n';
import { kmLabel } from './logic';

/** One timeline stop; `legKm` is the distance to the following stop, absent on the last one. */
export const StopRow = memo(function StopRow({ place, number, legKm }: { place: Place; number: number; legKm?: number }) {
  const c = useTheme();
  const { t, lang } = useT();
  const visited = useApp((s) => !!s.visited[place.id]);
  const toggle = useApp((s) => s.toggleVisited);
  const onToggle = () => {
    if (toggle(place.id)) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };
  return (
    <View style={styles.row}>
      <View style={styles.rail}>
        <View style={[styles.dot, { backgroundColor: visited ? c.greenSoft : c.primary }]}>
          {visited ? <Icon name="checkmark" size={16} color={c.green} /> : <T v="small" color="onPrimary">{number}</T>}
        </View>
        {legKm !== undefined && <View style={[styles.line, { backgroundColor: c.border }]} />}
      </View>
      <View style={styles.content}>
        <View style={styles.stop}>
          <Pressable
            accessibilityRole="button" accessibilityLabel={`${number}. ${place.name}`}
            onPress={() => router.push({ pathname: '/place/[id]', params: { id: place.id } })}
            style={({ pressed }) => [styles.press, pressed && styles.pressed]}
          >
            <PlaceImage place={place} style={styles.photo} iconSize={24} />
            <View style={styles.text}>
              <T v="label">{place.name}</T>
              <T v="small" color="textMuted">{`${place.district} · ${categoryLabel(place.category, lang)}`}</T>
            </View>
          </Pressable>
          <IconButton
            name={visited ? 'checkmark-circle' : 'ellipse-outline'} label={t('planMarkStop', { name: place.name })}
            active={visited} color={visited ? c.green : c.textMuted} onPress={onToggle}
          />
        </View>
        {legKm !== undefined && <T v="small" color="textMuted">{t('planStraightLine', { km: kmLabel(legKm, lang) })}</T>}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.md },
  rail: { width: 28, alignItems: 'center', paddingTop: 18 },
  dot: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  line: { flex: 1, width: 2, marginTop: 4, marginBottom: -14 },
  content: { flex: 1, gap: space.sm, paddingBottom: space.lg },
  stop: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  press: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md },
  pressed: { opacity: 0.7 },
  photo: { width: 64, height: 64, borderRadius: radius.sm },
  text: { flex: 1, gap: 2 },
});
