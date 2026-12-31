import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import { Alert, Linking, Platform, Pressable, ScrollView, Share, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card, EmptyState, Icon, IconButton, PlaceImage, T, Tag, type IconName } from '@/components/ui';
import { categoryLabel, getPlace, getPlaces, placeImage } from '@/core/data';
import { useApp } from '@/core/store';
import { space, useTheme } from '@/core/theme';
import type { Place } from '@/core/types';
import { nearestTo } from '@/features/explore/logic';
import { MyPhotos } from '@/features/explore/MyPhotos';
import { decimal, PlaceRow } from '@/features/explore/PlaceRow';
import { toggleVisited } from '@/features/explore/visit';
import { useT, type StringKey } from '@/i18n';

const INFO: { key: 'hours' | 'priceNote' | 'transport' | 'bestTime' | 'nearbyFood'; label: StringKey; icon: IconName }[] = [
  { key: 'hours', label: 'exploreHours', icon: 'time-outline' },
  { key: 'priceNote', label: 'explorePrice', icon: 'ticket-outline' },
  { key: 'transport', label: 'exploreTransport', icon: 'bus-outline' },
  { key: 'bestTime', label: 'exploreBestTime', icon: 'sunny-outline' },
  { key: 'nearbyFood', label: 'exploreFood', icon: 'restaurant-outline' },
];
const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

export default function PlaceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useT();
  const insets = useSafeAreaInsets();
  const place = getPlace(id, lang);
  if (!place) {
    return (
      <View style={{ paddingTop: insets.top + space.xxl }}>
        <EmptyState icon="location-outline" title={t('notFound')} action={<Button title={t('goHome')} onPress={() => router.dismissTo('/')} />} />
      </View>
    );
  }
  return <PlaceDetail key={id} place={place} />;
}

function PlaceDetail({ place }: { place: Place }) {
  const c = useTheme();
  const { t, lang } = useT();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const focused = useIsFocused();
  const visited = useApp((s) => !!s.visited[place.id]);
  const favorite = useApp((s) => s.favorites.includes(place.id));
  const toggleFavorite = useApp((s) => s.toggleFavorite);
  const [pastPhoto, setPastPhoto] = useState(false);
  const nearby = useMemo(() => nearestTo(place.coords, getPlaces(lang), 5, place.id), [place, lang]);

  const hasPhoto = !!placeImage(place.id);
  const barHeight = insets.top + 60;
  const photoHeight = hasPhoto ? Math.min(width * 0.85, height * 0.5) : barHeight + 120;
  const overPhoto = hasPhoto && !pastPhoto;
  const [lat, lng] = place.coords;
  // The tags exist only in Turkish, and "Ücretsiz" repeats the free tag.
  const tags = lang === 'tr' ? place.tags.filter((x) => x !== 'Ücretsiz') : [];

  const directions = () =>
    Linking.openURL(
      Platform.OS === 'ios'
        ? `https://maps.apple.com/?daddr=${lat},${lng}&q=${encodeURIComponent(place.name)}`
        : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
    ).catch(() => Alert.alert(t('exploreOpenFailed')));
  const share = () => {
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    Share.share({ message: `${place.name}, ${place.district}\n${place.summary}\n${url}` }).catch(() => {});
  };

  return (
    <View style={styles.fill}>
      {focused && <StatusBar style={overPhoto || c.dark ? 'light' : 'dark'} animated />}
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + space.xxl }}
        scrollEventThrottle={32}
        onScroll={(e) => setPastPhoto(e.nativeEvent.contentOffset.y > photoHeight - barHeight)}
      >
        <PlaceImage place={place} iconSize={72} style={{ width: '100%', height: photoHeight }} />
        <View style={styles.content}>
          <View style={styles.section}>
            <T v="hero">{place.name}</T>
            <Pressable
              accessibilityRole="link" accessibilityLabel={t('exploreDistrictPage', { name: place.district })}
              onPress={() => router.push({ pathname: '/district/[id]', params: { id: place.district } })} style={styles.district}
            >
              <Icon name="location-outline" size={17} color={c.primary} />
              <T v="label" color="primary">{place.district}</T>
              <Icon name="chevron-forward" size={14} color={c.primary} />
            </Pressable>
            <View style={styles.wrap}>
              <Tag label={categoryLabel(place.category, lang)} />
              <Tag label={t(place.isFree ? 'free' : 'paid')} tone={place.isFree ? 'green' : 'neutral'} />
              {place.muzekartValid && <Tag label={t('muzekart')} tone="gold" />}
              {tags.map((x) => <Tag key={x} label={x} />)}
            </View>
            <View accessible style={styles.inline}>
              <Icon name="star" size={17} color={c.goldFill} />
              <T v="label">{decimal(place.googleRating.toFixed(1), lang)}</T>
              <T v="label" color="textMuted">{t('exploreRating')}</T>
            </View>
          </View>

          <Pressable
            accessibilityRole="checkbox" accessibilityState={{ checked: visited }} accessibilityLabel={t('markVisited')}
            onPress={() => toggleVisited(place.id)}
            style={({ pressed }) => [styles.visit, { backgroundColor: visited ? c.greenSoft : c.primary }, pressed && styles.pressed]}
          >
            <Icon name={visited ? 'checkmark-circle' : 'ellipse-outline'} size={26} color={visited ? c.green : c.onPrimary} />
            <T v="heading" color={visited ? 'green' : 'onPrimary'} style={styles.shrink}>{t(visited ? 'visited' : 'markVisited')}</T>
          </Pressable>
          <View style={styles.actions}>
            <Button kind="secondary" icon="navigate-outline" title={t('exploreDirections')} onPress={directions} style={styles.action} />
            <Button
              kind="secondary" icon="map-outline" title={t('exploreOnMap')} style={styles.action}
              onPress={() => router.dismissTo({ pathname: '/map', params: { place: place.id } })}
            />
          </View>

          <T>{place.summary}</T>
          {place.guide.trim() !== place.summary.trim() && (
            <View style={styles.section}>
              <T v="heading" accessibilityRole="header">{t('exploreGuide')}</T>
              <T>{place.guide}</T>
            </View>
          )}

          <Card style={styles.info}>
            <T v="heading" accessibilityRole="header">{t('exploreInfo')}</T>
            {INFO.filter((x) => place[x.key]).map((x) => (
              <View key={x.key} accessible style={styles.infoRow}>
                <Icon name={x.icon} color={c.primary} />
                <View style={styles.fill}>
                  <T v="small" color="textMuted">{t(x.label)}</T>
                  <T>{place[x.key]}</T>
                </View>
              </View>
            ))}
          </Card>
          <Card style={styles.section}>
            <T v="heading" accessibilityRole="header">{t('exploreReviews')}</T>
            <T>{place.googleReviewSummary}</T>
          </Card>

          <MyNote placeId={place.id} />
          <MyPhotos placeId={place.id} />

          <View style={styles.section}>
            <T v="heading" accessibilityRole="header">{t('exploreNearby')}</T>
            {nearby.map((x) => <PlaceRow key={x.place.id} place={x.place} distanceKm={x.km} />)}
          </View>
          {hasPhoto && place.imageSource && <T v="small" color="textMuted">{t('exploreCredit', { source: place.imageSource })}</T>}
        </View>
      </ScrollView>

      {overPhoto && <View pointerEvents="none" style={[styles.scrim, { height: insets.top + 40 }]} />}
      <View
        pointerEvents="box-none"
        style={[styles.bar, { paddingTop: insets.top + space.sm }, pastPhoto && { backgroundColor: c.bg, borderBottomColor: c.border, borderBottomWidth: StyleSheet.hairlineWidth }]}
      >
        <IconButton name="chevron-back" label={t('back')} onPress={goBack} />
        <View pointerEvents="none" style={styles.fill}>
          {pastPhoto && <T v="label" numberOfLines={1} style={styles.barTitle}>{place.name}</T>}
        </View>
        <IconButton
          name={favorite ? 'heart' : 'heart-outline'} label={t(favorite ? 'unfavorite' : 'favorite')} active={favorite}
          color={favorite ? c.danger : undefined} onPress={() => toggleFavorite(place.id)}
        />
        <IconButton name="share-outline" label={t('exploreShare')} onPress={share} />
      </View>
    </View>
  );
}

function MyNote({ placeId }: { placeId: string }) {
  const c = useTheme();
  const { t } = useT();
  const note = useApp((s) => s.notes[placeId]);
  const action = t(note ? 'exploreNoteEdit' : 'exploreNoteAdd');
  const stars = note?.rating ? t('exploreStars', { n: note.rating }) : '';
  return (
    <Card
      style={styles.section} label={[t('exploreNote'), stars, note?.text, action].filter(Boolean).join('. ')}
      onPress={() => router.push({ pathname: '/note/[id]', params: { id: placeId } })}
    >
      <T v="heading">{t('exploreNote')}</T>
      {!!note?.rating && (
        <View style={styles.inline}>
          {[1, 2, 3, 4, 5].map((n) => <Icon key={n} name={n <= note.rating ? 'star' : 'star-outline'} size={16} color={c.goldFill} />)}
        </View>
      )}
      {note ? !!note.text && <T>{note.text}</T> : <T color="textMuted">{t('exploreNoteEmpty')}</T>}
      <View style={styles.inline}>
        <Icon name="create-outline" size={17} color={c.primary} />
        <T v="label" color="primary">{action}</T>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  shrink: { flexShrink: 1 },
  content: { width: '100%', maxWidth: 700, alignSelf: 'center', padding: space.lg, gap: space.xl },
  section: { gap: space.sm },
  district: { minHeight: 44, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: space.xs },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  inline: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  visit: { minHeight: 60, borderRadius: 999, paddingHorizontal: space.xl, paddingVertical: space.sm, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.md },
  actions: { flexDirection: 'row', gap: space.sm, marginTop: -space.sm },
  action: { flex: 1, paddingHorizontal: space.sm },
  info: { gap: space.lg },
  infoRow: { flexDirection: 'row', gap: space.md },
  scrim: { position: 'absolute', top: 0, left: 0, right: 0, backgroundImage: 'linear-gradient(to bottom, rgba(0,0,0,0.55), rgba(0,0,0,0))' },
  bar: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.lg, paddingBottom: space.sm },
  barTitle: { textAlign: 'center' },
  pressed: { opacity: 0.7 },
});
