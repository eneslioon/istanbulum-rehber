import { Stack } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProgressBar, T } from '@/components/ui';
import { space } from '@/core/theme';
import { BadgeCard } from '@/features/journal/BadgeCard';
import { useBadges } from '@/features/journal/useBadges';
import { useT } from '@/i18n';

export default function BadgesScreen() {
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const badges = useBadges();
  const count = badges.filter((b) => b.unlocked).length;
  const summary = t('journalBadgesSummary', { count, total: badges.length });
  return (
    <>
      <Stack.Screen options={{ title: t('journalBadgesTitle') }} />
      <FlatList
        data={badges}
        keyExtractor={(b) => b.id}
        renderItem={({ item }) => <BadgeCard badge={item} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <T v="heading">{summary}</T>
            <ProgressBar pct={Math.round((count / badges.length) * 100)} label={summary} />
          </View>
        }
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xl }]}
      />
    </>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 700, alignSelf: 'center', padding: space.lg, gap: space.sm },
  header: { gap: space.sm, marginBottom: space.sm },
});
