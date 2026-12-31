import { router } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Card, Icon, T, Tag } from '@/components/ui';
import { space, useTheme } from '@/core/theme';
import type { CityEvent } from '@/core/types';
import { useT } from '@/i18n';
import { eventCategory } from './logic';
import { SaveEventButton, styles as shared } from './parts';

export const EventCard = memo(function EventCard({ event }: { event: CityEvent }) {
  const c = useTheme();
  const { t } = useT();
  const cat = eventCategory(event.category);
  const price = t(event.isFree ? 'free' : 'paid');
  // The save button sits beside the pressable area, not in it, so screen readers can reach both.
  return (
    <Card style={styles.card}>
      <Pressable
        accessibilityRole="button" accessibilityLabel={[event.title, event.dateRange, event.district, price].join(', ')}
        onPress={() => router.push({ pathname: '/event/[id]', params: { id: event.id } })}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <View style={shared.wrap}>
          <Icon name={cat.icon} size={16} color={c.gold} />
          <T v="small" color="gold">{t(cat.label)}</T>
        </View>
        <T v="heading">{event.title}</T>
        <T v="label" color="textMuted">{event.dateRange}</T>
        <View style={shared.wrap}>
          <Tag label={price} tone={event.isFree ? 'green' : 'neutral'} />
          <Tag label={event.district} />
        </View>
      </Pressable>
      <SaveEventButton id={event.id} />
    </Card>
  );
});

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm },
  main: { flex: 1, gap: space.sm },
  pressed: { opacity: 0.7 },
});
