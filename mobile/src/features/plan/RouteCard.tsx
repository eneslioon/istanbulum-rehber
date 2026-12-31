import { router } from 'expo-router';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, PlaceImage, ProgressBar, T, Tag } from '@/components/ui';
import { getPlace, placeImage } from '@/core/data';
import { radius, space } from '@/core/theme';
import type { CityRoute, Place } from '@/core/types';
import { useT } from '@/i18n';
import { sourceKm } from './logic';
import { styles as shared } from './parts';

/** Up to three stops for the collage, those with a photo first. */
function collage(route: CityRoute): Place[] {
  const stops = route.placeIds.map((id) => getPlace(id, 'tr')).filter((p) => !!p);
  const withPhoto = stops.filter((p) => placeImage(p.id));
  return withPhoto.length >= 3 ? withPhoto.slice(0, 3) : (withPhoto.length ? withPhoto : stops).slice(0, 1);
}

export const RouteCard = memo(function RouteCard({ route, done }: { route: CityRoute; done: number }) {
  const { t, lang } = useT();
  const total = route.placeIds.length;
  const [first, ...rest] = collage(route);
  const progress = done === total ? t('planRouteDone') : t('planProgress', { done, total });
  return (
    <Card
      onPress={() => router.push({ pathname: '/route/[id]', params: { id: route.id } })}
      label={[route.title, route.duration, route.difficulty, t('planStops', { n: total }), progress].filter(Boolean).join(', ')}
      style={styles.card}
    >
      <View style={styles.photos}>
        {first && <PlaceImage place={first} style={styles.big} />}
        {rest.length > 0 && <View style={styles.side}>{rest.map((p) => <PlaceImage key={p.id} place={p} style={shared.flex} />)}</View>}
      </View>
      <View style={styles.body}>
        <T v="small" color="gold">{route.badge}</T>
        <T v="heading">{route.title}</T>
        <View style={shared.wrap}>
          <Tag label={route.duration} />
          <Tag label={t('planStops', { n: total })} />
          {!!route.distanceKm && <Tag label={sourceKm(route.distanceKm, lang)} />}
          {!!route.difficulty && <Tag label={route.difficulty} tone="gold" />}
        </View>
        <ProgressBar pct={(done / total) * 100} />
        <T v="small" color={done === total ? 'green' : 'textMuted'}>{progress}</T>
      </View>
    </Card>
  );
});

const styles = StyleSheet.create({
  card: { padding: 0, overflow: 'hidden', borderRadius: radius.md },
  photos: { flexDirection: 'row', height: 150, gap: 2 },
  big: { flex: 2 },
  side: { flex: 1, gap: 2 },
  body: { padding: space.lg, gap: space.sm },
});
