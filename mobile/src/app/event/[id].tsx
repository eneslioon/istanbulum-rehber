import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button, Card, EmptyState, T, Tag } from '@/components/ui';
import { getEvent, getPlace } from '@/core/data';
import { useApp } from '@/core/store';
import { space } from '@/core/theme';
import { PlaceRow } from '@/features/explore/PlaceRow';
import { usePlanActions } from '@/features/plan/actions';
import { eventCategory } from '@/features/plan/logic';
import { Fact, Note, Page, styles as shared } from '@/features/plan/parts';
import { useT } from '@/i18n';

export default function EventScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useT();
  const { directions, share } = usePlanActions();
  const saved = useApp((s) => s.savedEvents.includes(id));
  const toggle = useApp((s) => s.toggleSavedEvent);
  const event = getEvent(id, lang);
  if (!event) {
    return (
      <>
        <Stack.Screen options={{ title: t('planEvent') }} />
        <EmptyState icon="calendar-outline" title={t('notFound')} action={<Button title={t('goHome')} onPress={() => router.replace('/')} />} />
      </>
    );
  }
  const place = getPlace(event.placeId ?? '', lang);
  return (
    <Page>
      <Stack.Screen options={{ title: t('planEvent') }} />
      <T v="hero">{event.title}</T>
      <View style={shared.wrap}>
        <Tag label={t(eventCategory(event.category).label)} tone="gold" />
        <Tag label={t(event.isFree ? 'free' : 'paid')} tone={event.isFree ? 'green' : 'neutral'} />
      </View>
      <T>{event.description}</T>
      <Card style={styles.facts}>
        <Fact icon="calendar-outline" label={t('planWhen')} value={event.dateRange} />
        <Fact icon="location-outline" label={t('planWhere')} value={event.district} />
        <Fact icon="pricetag-outline" label={t('planPrice')} value={event.priceNote} />
        <Fact icon="bus-outline" label={t('planTransport')} value={event.transport} />
      </Card>
      <Note text={t('planEventsNote')} />
      <View style={shared.wrap}>
        <Button
          kind={saved ? 'success' : 'primary'} icon={saved ? 'bookmark' : 'bookmark-outline'} style={styles.grow}
          title={t(saved ? 'planSaved' : 'planSaveEvent')} onPress={() => toggle(event.id)}
        />
        <Button
          kind="secondary" icon="share-outline" title={t('planShare')} style={styles.grow}
          onPress={() => share([event.title, event.dateRange, event.district, event.priceNote, '', event.description])}
        />
      </View>
      {place && (
        <View style={styles.facts}>
          <T v="title">{t('planRelatedPlace')}</T>
          <PlaceRow place={place} />
          {/* Names the target: a few events are linked to a nearby place, not their exact venue. */}
          <Button kind="secondary" icon="navigate-outline" title={t('planDirectionsTo', { name: place.name })} onPress={() => directions(place.coords)} />
        </View>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({ facts: { gap: space.md }, grow: { flexGrow: 1 } });
