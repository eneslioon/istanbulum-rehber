import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Card, Icon, IconButton, PlaceImage, ProgressBar, T } from '@/components/ui';
import { getPlaces, TOTAL_PLACES } from '@/core/data';
import { useApp } from '@/core/store';
import { radius, space, useTheme } from '@/core/theme';
import { useT } from '@/i18n';
import { dailyPick } from './logic';

export function ExploreHero({ visitedCount }: { visitedCount: number }) {
  const c = useTheme();
  const { t, lang } = useT();
  const name = useApp((s) => s.name);
  const pick = dailyPick(getPlaces(lang));
  const progress = t(visitedCount ? 'exploreProgress' : 'exploreProgressNone', { count: visitedCount, total: TOTAL_PLACES });

  return (
    <View style={styles.wrap}>
      <View style={styles.top}>
        <View style={styles.flex}>
          <T color="textMuted" numberOfLines={1}>{name ? t('exploreHelloName', { name }) : t('exploreHello')}</T>
          <T v="hero">{t('exploreHero')}</T>
        </View>
        <IconButton name="settings-outline" label={t('exploreSettings')} onPress={() => router.push('/settings')} />
      </View>
      <View style={styles.progress}>
        <T v="label" color="textMuted">{progress}</T>
        <ProgressBar pct={(visitedCount / TOTAL_PLACES) * 100} label={progress} />
      </View>
      <Card
        style={styles.pick} label={`${t('exploreDaily')}: ${pick.name}, ${pick.district}`}
        onPress={() => router.push({ pathname: '/place/[id]', params: { id: pick.id } })}
      >
        <PlaceImage place={pick} style={styles.pickImage} iconSize={56} />
        <View style={styles.pickBody}>
          <T v="label" color="gold">{t('exploreDaily')}</T>
          <T v="title">{pick.name}</T>
          <T v="small" color="textMuted">{pick.district}</T>
          <T numberOfLines={3}>{pick.summary}</T>
        </View>
      </Card>
      <Card style={styles.kit} label={`${t('exploreKit')}. ${t('exploreKitText')}`} onPress={() => router.push('/kit')}>
        <Icon name="book-outline" size={24} color={c.primary} />
        <View style={styles.flex}>
          <T v="heading">{t('exploreKit')}</T>
          <T v="small" color="textMuted">{t('exploreKitText')}</T>
        </View>
        <Icon name="chevron-forward" size={18} color={c.textMuted} />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.lg, paddingTop: space.sm, paddingBottom: space.lg },
  flex: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  progress: { gap: space.sm },
  pick: { padding: 0, overflow: 'hidden', borderRadius: radius.lg },
  pickImage: { width: '100%', height: 190 },
  pickBody: { padding: space.lg, gap: space.xs },
  kit: { flexDirection: 'row', alignItems: 'center', gap: space.md },
});
