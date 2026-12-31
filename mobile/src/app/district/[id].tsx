import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, EmptyState, ProgressBar, T, Tag } from '@/components/ui';
import { getDistrict, getPlaces } from '@/core/data';
import { districtProgress } from '@/core/progress';
import { useVisitedSet } from '@/core/store';
import { space } from '@/core/theme';
import type { Place } from '@/core/types';
import { PlaceRow } from '@/features/explore/PlaceRow';
import { districtTagline } from '@/features/explore/taglines';
import { useT } from '@/i18n';

const Gap = () => <View style={styles.gap} />;
const renderItem = ({ item }: { item: Place }) => <PlaceRow place={item} />;

export default function DistrictScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useT();
  const insets = useSafeAreaInsets();
  const visited = useVisitedSet();
  const places = useMemo(() => getPlaces(lang).filter((p) => p.district === id), [lang, id]);
  const d = getDistrict(id);

  if (!d) {
    return (
      <>
        <Stack.Screen options={{ title: t('notFound') }} />
        <EmptyState icon="location-outline" title={t('notFound')} action={<Button title={t('goHome')} onPress={() => router.dismissTo('/')} />} />
      </>
    );
  }
  const p = districtProgress(d.id, visited);
  const progress = t('exploreDistrictProgress', { count: p.count, total: p.total });
  return (
    <>
      <Stack.Screen options={{ title: d.name }} />
      <FlatList
        data={places}
        keyExtractor={(x) => x.id}
        renderItem={renderItem}
        ItemSeparatorComponent={Gap}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xl }]}
        ListHeaderComponent={
          <View style={styles.header}>
            <T v="hero">{d.name}</T>
            <Tag label={t(d.side === 'Avrupa' ? 'exploreEurope' : 'exploreAsia')} />
            <T color="textMuted">{districtTagline(d, lang)}</T>
            <View style={styles.progress}>
              <T v="label">{progress}</T>
              <ProgressBar pct={p.pct} label={progress} />
            </View>
            <Button icon="map-outline" title={t('exploreOnMap')} onPress={() => router.dismissTo({ pathname: '/map', params: { district: d.id } })} />
          </View>
        }
      />
    </>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 700, alignSelf: 'center', paddingHorizontal: space.lg },
  header: { gap: space.md, paddingBottom: space.xl },
  progress: { gap: space.sm },
  gap: { height: space.sm },
});
