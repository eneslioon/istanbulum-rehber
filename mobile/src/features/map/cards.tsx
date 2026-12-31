import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Button, Card, Icon, IconButton, PlaceImage, ProgressBar, T } from '@/components/ui';
import { categoryLabel } from '@/core/data';
import { districtProgress } from '@/core/progress';
import { radius, space } from '@/core/theme';
import type { Place } from '@/core/types';
import { toggleVisited } from '@/features/explore/visit';
import { useT } from '@/i18n';

function Sheet({ children, onClose, head }: { children?: ReactNode; onClose: () => void; head: ReactNode }) {
  const { t } = useT();
  return (
    <Animated.View entering={FadeInDown.duration(180)}>
      <Card style={styles.card}>
        <View style={styles.head}>
          {head}
          <IconButton name="close" label={t('close')} onPress={onClose} style={styles.close} />
        </View>
        {children}
      </Card>
    </Animated.View>
  );
}

export function PlaceCard({ place, visited, stop, onClose }: { place: Place; visited: boolean; stop?: number; onClose: () => void }) {
  const { t, lang } = useT();
  return (
    <Sheet
      onClose={onClose}
      head={
        <>
          <PlaceImage place={place} style={styles.photo} iconSize={28} />
          <View style={styles.text}>
            {stop && <T v="small" color="gold">{t('mapStop', { n: stop })}</T>}
            <T v="heading" numberOfLines={2}>{place.name}</T>
            <T v="small" color="textMuted" numberOfLines={2}>{place.district} · {categoryLabel(place.category, lang)}</T>
          </View>
        </>
      }
    >
      <View style={styles.actions}>
        <Button
          title={t(visited ? 'mapVisitedDone' : 'mapVisited')} icon={visited ? 'checkmark-circle' : 'ellipse-outline'}
          kind={visited ? 'success' : 'secondary'} onPress={() => toggleVisited(place.id)} style={styles.action}
        />
        <Button title={t('mapDetail')} onPress={() => router.push({ pathname: '/place/[id]', params: { id: place.id } })} style={styles.action} />
      </View>
    </Sheet>
  );
}

export function DistrictCard({ id, name, visited, onClose }: { id: string; name: string; visited: ReadonlySet<string>; onClose: () => void }) {
  const { t } = useT();
  const { count, total, pct } = districtProgress(id, visited);
  const summary = t('mapDistrictProgress', { count, total, pct });
  return (
    <Sheet
      onClose={onClose}
      head={
        <View style={styles.text}>
          <T v="title">{name}</T>
          <T v="small" color="textMuted">{summary}</T>
        </View>
      }
    >
      <ProgressBar pct={pct} label={summary} />
      <Button title={t('mapDistrictOpen')} icon="arrow-forward" onPress={() => router.push({ pathname: '/district/[id]', params: { id } })} />
    </Sheet>
  );
}

export type NoticeKind = 'denied' | 'unavailable' | 'outside' | 'missing';
const NOTICES = { denied: 'mapDenied', unavailable: 'mapUnavailable', outside: 'mapOutside', missing: 'mapMissing' } as const;
export function NoticeCard({ kind, onClose }: { kind: NoticeKind; onClose: () => void }) {
  const { t } = useT();
  return (
    <Sheet
      onClose={onClose}
      head={
        <>
          <Icon name={kind === 'missing' ? 'alert-circle-outline' : 'location-outline'} size={24} />
          <View style={styles.text} accessibilityLiveRegion="polite" accessibilityRole="alert">
            {kind === 'denied' && <T v="heading">{t('permissionNeeded')}</T>}
            <T v="label" color="textMuted">{t(NOTICES[kind])}</T>
          </View>
        </>
      }
    >
      {kind === 'denied' && <Button title={t('openSettings')} icon="settings-outline" onPress={() => Linking.openSettings()} />}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  card: { padding: space.md, gap: space.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  photo: { width: 76, height: 76, borderRadius: radius.sm },
  text: { flex: 1, gap: 2 },
  close: { alignSelf: 'flex-start' },
  actions: { flexDirection: 'row', gap: space.sm },
  action: { flex: 1 },
});
