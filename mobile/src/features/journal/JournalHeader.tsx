import { router } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Chip, IconButton, ProgressBar, T } from '@/components/ui';
import { DISTRICTS, getPlaces } from '@/core/data';
import { listProgress } from '@/core/progress';
import { useApp, useVisitedSet } from '@/core/store';
import { space } from '@/core/theme';
import { useT, type StringKey } from '@/i18n';
import { BadgeCard } from './BadgeCard';
import { nextBadges, type Section } from './logic';
import { useBadges } from './useBadges';

const SECTIONS: { id: Section; label: StringKey }[] = [
  { id: 'visits', label: 'journalVisits' },
  { id: 'photos', label: 'journalPhotos' },
  { id: 'notes', label: 'journalNotes' },
  { id: 'favorites', label: 'journalFavorites' },
];

export function JournalHeader({ section, onSection }: { section: Section; onSection: (s: Section) => void }) {
  const { t } = useT();
  const name = useApp((s) => s.name);
  const photos = useApp((s) => s.photos.length);
  const notes = useApp((s) => Object.keys(s.notes).length);
  const favorites = useApp((s) => s.favorites.length);
  const visited = useVisitedSet();
  const badges = useBadges();
  const { progress, districts } = useMemo(() => {
    const all = getPlaces('tr');
    return {
      progress: listProgress(all.map((p) => p.id), visited),
      districts: new Set(all.filter((p) => visited.has(p.id)).map((p) => p.district)).size,
    };
  }, [visited]);
  const next = useMemo(() => nextBadges(badges), [badges]);
  const counts: Record<Section, number> = { visits: progress.count, photos, notes, favorites };
  const stats: [StringKey, string][] = [
    ['journalStatVisited', `${progress.count}`],
    ['journalStatDistricts', `${districts}/${DISTRICTS.length}`],
    ['journalStatPhotos', `${photos}`],
    ['journalStatBadges', `${badges.filter((b) => b.unlocked).length}/${badges.length}`],
  ];

  return (
    <View style={styles.root}>
      <View style={styles.top}>
        <View style={styles.flex}>
          {!!name && <T v="label" color="textMuted" numberOfLines={1}>{t('journalHello', { name })}</T>}
          <T v="hero">{t('journalTitle')}</T>
        </View>
        <IconButton name="settings-outline" label={t('journalSettings')} onPress={() => router.push('/settings')} />
      </View>

      <Card style={styles.card}>
        <T v="heading">{t('journalProgress', { pct: progress.pct })}</T>
        <ProgressBar pct={progress.pct} label={t('journalProgress', { pct: progress.pct })} />
        <T v="small" color="textMuted">{t('journalProgressCount', { count: progress.count, total: progress.total })}</T>
        <View style={styles.stats}>
          {stats.map(([label, value]) => (
            <View key={label} accessible accessibilityLabel={`${t(label)}: ${value}`} style={styles.stat}>
              <T v="title" accessibilityRole="text" numberOfLines={1} adjustsFontSizeToFit>{value}</T>
              <T v="small" color="textMuted" numberOfLines={1} adjustsFontSizeToFit>{t(label)}</T>
            </View>
          ))}
        </View>
      </Card>

      <View style={styles.badges}>
        <T v="title">{t('journalNextBadges')}</T>
        {next.length ? next.map((b) => <BadgeCard key={b.id} badge={b} />) : <T color="textMuted">{t('journalAllUnlocked')}</T>}
        <Button kind="secondary" icon="ribbon-outline" title={t('journalAllBadges')} onPress={() => router.push('/badges')} />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.chips}>
        {SECTIONS.map((s) => (
          <Chip key={s.id} label={`${t(s.label)} (${counts[s.id]})`} selected={s.id === section} onPress={() => onSection(s.id)} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.xl, paddingBottom: space.xs },
  top: { flexDirection: 'row', alignItems: 'flex-end', gap: space.md },
  flex: { flex: 1 },
  card: { gap: space.sm },
  stats: { flexDirection: 'row', gap: space.sm, marginTop: space.sm },
  stat: { flex: 1, alignItems: 'center' },
  badges: { gap: space.sm },
  bleed: { marginHorizontal: -space.lg },
  chips: { gap: space.sm, paddingHorizontal: space.lg, paddingVertical: space.xs },
});
