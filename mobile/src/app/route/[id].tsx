import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Card, EmptyState, Icon, PlaceImage, ProgressBar, T } from '@/components/ui';
import { getPlace, getRoute } from '@/core/data';
import { listProgress } from '@/core/progress';
import { useVisitedSet } from '@/core/store';
import { radius, space, useTheme } from '@/core/theme';
import { usePlanActions } from '@/features/plan/actions';
import { kmLabel, routeLegs, sourceKm } from '@/features/plan/logic';
import { Fact, Page, styles as shared } from '@/features/plan/parts';
import { StopRow } from '@/features/plan/StopRow';
import { useT } from '@/i18n';

export default function RouteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useT();
  const c = useTheme();
  const visited = useVisitedSet();
  const { directions, share } = usePlanActions();
  const route = getRoute(id, lang);
  const { stops, legs } = useMemo(() => {
    const list = (route?.placeIds ?? []).map((p) => getPlace(p, lang)).filter((p) => !!p);
    return { stops: list, legs: routeLegs(list) };
  }, [route, lang]);

  if (!route) {
    return (
      <>
        <Stack.Screen options={{ title: t('planRoute') }} />
        <EmptyState icon="trail-sign-outline" title={t('notFound')} action={<Button title={t('goHome')} onPress={() => router.replace('/')} />} />
      </>
    );
  }
  const { count, total, pct } = listProgress(route.placeIds, visited);
  const next = stops.find((p) => !visited.has(p.id));
  const progress = t('planProgress', { done: count, total });
  return (
    <Page>
      <Stack.Screen options={{ title: t('planRoute') }} />
      <View style={styles.tight}>
        <T v="label" color="gold">{route.badge}</T>
        <T v="hero">{route.title}</T>
      </View>
      <T>{route.description}</T>

      <Card style={styles.facts}>
        <Fact icon="time-outline" label={t('planDuration')} value={route.duration} />
        {/* Only some routes state a distance or difficulty in the source. */}
        {route.distanceKm
          ? <Fact icon="footsteps-outline" label={t('planDistance')} value={sourceKm(route.distanceKm, lang)} />
          : <Fact icon="resize-outline" label={t('planDistanceStraight')} value={kmLabel(legs.reduce((a, b) => a + b, 0), lang)} />}
        {!!route.difficulty && <Fact icon="trending-up-outline" label={t('planDifficulty')} value={route.difficulty} />}
        <Fact icon="flag-outline" label={t('planStopCount')} value={String(total)} />
        <Fact icon="bus-outline" label={t('planTransport')} value={route.transportSummary} />
      </Card>

      <View style={styles.tight}>
        <ProgressBar pct={pct} label={progress} />
        <T v="small" color="textMuted">{progress}</T>
      </View>

      {next ? (
        <Card style={styles.next}>
          <View style={shared.row}>
            <PlaceImage place={next} style={styles.photo} iconSize={24} />
            <View style={shared.flex}>
              <T v="small" color="gold">{t(count ? 'planContinue' : 'planStart')}</T>
              <T v="heading">{next.name}</T>
            </View>
          </View>
          <Button
            icon="navigate-outline" title={t(count ? 'planContinueCta' : 'planStartCta')}
            onPress={() => directions(next.coords)}
          />
        </Card>
      ) : (
        <Card style={shared.row}>
          <Icon name="checkmark-circle" size={28} color={c.green} />
          <View style={shared.flex}>
            <T v="heading">{t('planRouteDone')}</T>
            <T color="textMuted">{t('planDoneText')}</T>
          </View>
        </Card>
      )}

      <View style={shared.wrap}>
        <Button
          kind="secondary" icon="map-outline" title={t('planShowOnMap')} style={styles.grow}
          onPress={() => router.dismissTo({ pathname: '/map', params: { route: route.id } })}
        />
        <Button
          kind="secondary" icon="share-outline" title={t('planShare')} style={styles.grow}
          onPress={() => share([route.title, `${route.duration} · ${t('planStops', { n: total })}`, '', ...stops.map((p, i) => `${i + 1}. ${p.name}`)])}
        />
      </View>

      <View style={styles.tight}>
        <T v="title">{t('planTimeline')}</T>
        <T v="small" color="textMuted">{t('planStraightNote')}</T>
      </View>
      <View>{stops.map((p, i) => <StopRow key={p.id} place={p} number={i + 1} legKm={legs[i]} />)}</View>
    </Page>
  );
}

const styles = StyleSheet.create({
  tight: { gap: space.sm },
  facts: { gap: space.md },
  next: { gap: space.md },
  photo: { width: 64, height: 64, borderRadius: radius.sm },
  grow: { flexGrow: 1 },
});
