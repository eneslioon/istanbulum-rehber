import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card, Chip, EmptyState, Icon, T } from '@/components/ui';
import { getEvents, getRoutes } from '@/core/data';
import { listProgress } from '@/core/progress';
import { useApp, useVisitedSet } from '@/core/store';
import { space, useTheme } from '@/core/theme';
import { EventCard } from '@/features/plan/EventCard';
import { EVENT_CATEGORIES, filterEvents, NO_FILTER, type EventFilter } from '@/features/plan/logic';
import { Note, Segmented, styles as shared } from '@/features/plan/parts';
import { RouteCard } from '@/features/plan/RouteCard';
import { useT } from '@/i18n';

export default function PlanScreen() {
  const { t } = useT();
  const { top } = useSafeAreaInsets();
  const [tab, setTab] = useState<'routes' | 'events'>('routes');
  // Kept here so the filters survive switching between the two lists.
  const [filter, setFilter] = useState(NO_FILTER);
  return (
    <View style={[shared.flex, { paddingTop: top + space.md }]}>
      <View style={[shared.column, styles.head]}>
        <T v="hero">{t('planTitle')}</T>
        <Segmented
          value={tab} onChange={setTab}
          options={[{ id: 'routes', label: t('planRoutes') }, { id: 'events', label: t('planEvents') }]}
        />
      </View>
      {tab === 'routes' ? <Routes /> : <Events filter={filter} setFilter={setFilter} />}
    </View>
  );
}

function KitEntry() {
  const c = useTheme();
  const { t } = useT();
  return (
    <Card onPress={() => router.push('/kit')} label={`${t('planKit')}, ${t('planKitEntry')}`} style={shared.row}>
      <Icon name="subway-outline" size={26} color={c.primary} />
      <View style={shared.flex}>
        <T v="heading">{t('planKit')}</T>
        <T v="small" color="textMuted">{t('planKitEntry')}</T>
      </View>
      <Icon name="chevron-forward" color={c.textMuted} />
    </Card>
  );
}

function Routes() {
  const { t, lang } = useT();
  const visited = useVisitedSet();
  return (
    <FlatList
      data={getRoutes(lang)} keyExtractor={(r) => r.id} extraData={visited} initialNumToRender={4}
      contentContainerStyle={[shared.column, styles.list]}
      ListHeaderComponent={<View style={styles.header}><KitEntry /><T color="textMuted">{t('planRoutesIntro')}</T></View>}
      renderItem={({ item }) => <RouteCard route={item} done={listProgress(item.placeIds, visited).count} />}
    />
  );
}

function Events({ filter, setFilter }: { filter: EventFilter; setFilter: (f: EventFilter) => void }) {
  const { t, lang } = useT();
  const saved = useApp((s) => s.savedEvents);
  const data = useMemo(() => filterEvents(getEvents(lang), filter, saved), [lang, filter, saved]);
  const noneSaved = filter.saved && saved.length === 0;
  return (
    <FlatList
      data={data} keyExtractor={(e) => e.id} initialNumToRender={6}
      contentContainerStyle={[shared.column, styles.list]}
      ListHeaderComponent={
        <View style={styles.header}>
          <KitEntry />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll} contentContainerStyle={styles.chips}>
            <Chip label={t('all')} selected={!filter.free && !filter.saved && !filter.category} onPress={() => setFilter(NO_FILTER)} />
            <Chip
              label={saved.length ? `${t('planFilterSaved')} (${saved.length})` : t('planFilterSaved')} icon="bookmark-outline"
              selected={filter.saved} onPress={() => setFilter({ ...filter, saved: !filter.saved })}
            />
            <Chip label={t('free')} selected={filter.free} onPress={() => setFilter({ ...filter, free: !filter.free })} />
            {EVENT_CATEGORIES.map((c) => (
              <Chip
                key={c.id} label={t(c.label)} icon={c.icon} selected={filter.category === c.id}
                onPress={() => setFilter({ ...filter, category: filter.category === c.id ? null : c.id })}
              />
            ))}
          </ScrollView>
          <Note text={t('planEventsNote')} />
        </View>
      }
      ListEmptyComponent={
        <EmptyState
          icon={noneSaved ? 'bookmark-outline' : 'calendar-outline'}
          title={t(noneSaved ? 'planNoSaved' : 'planNoEvents')} text={t(noneSaved ? 'planNoSavedText' : 'planNoEventsText')}
          action={<Button kind="secondary" title={t('planClearFilters')} onPress={() => setFilter(NO_FILTER)} />}
        />
      }
      renderItem={({ item }) => <EventCard event={item} />}
    />
  );
}

const styles = StyleSheet.create({
  head: { gap: space.md, paddingBottom: space.md },
  list: { gap: space.md, paddingBottom: space.xl },
  header: { gap: space.md },
  chipScroll: { marginHorizontal: -space.lg },
  chips: { gap: space.sm, paddingHorizontal: space.lg },
});
