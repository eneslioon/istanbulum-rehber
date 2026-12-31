import { Image } from 'expo-image';
import { router } from 'expo-router';
import { memo, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card, EmptyState, T, type IconName } from '@/components/ui';
import { getPlace } from '@/core/data';
import { photoUri } from '@/core/photos';
import { useApp } from '@/core/store';
import { radius, space, useTheme } from '@/core/theme';
import { PlaceRow } from '@/features/explore/PlaceRow';
import { JournalHeader } from '@/features/journal/JournalHeader';
import { formatDate, journalRows, PHOTO_COLUMNS, type Row, type Section } from '@/features/journal/logic';
import { Stars } from '@/features/journal/Stars';
import { useT, type StringKey } from '@/i18n';

const EMPTY: Record<Section, { icon: IconName; title: StringKey; text: StringKey }> = {
  visits: { icon: 'footsteps-outline', title: 'journalNoVisits', text: 'journalNoVisitsText' },
  photos: { icon: 'images-outline', title: 'journalNoPhotos', text: 'journalNoPhotosText' },
  notes: { icon: 'create-outline', title: 'journalNoNotes', text: 'journalNoNotesText' },
  favorites: { icon: 'heart-outline', title: 'journalNoFavorites', text: 'journalNoFavoritesText' },
};

const JournalRow = memo(function JournalRow({ row }: { row: Row }) {
  const c = useTheme();
  const { t, lang } = useT();
  if (row.kind === 'date') return <T v="label" color="textMuted" accessibilityRole="header" style={styles.date}>{row.label}</T>;
  if (row.kind === 'place') return <PlaceRow place={row.place} />;
  if (row.kind === 'note') {
    const { place, note } = row;
    return (
      <Card
        style={styles.note}
        label={[place.name, note.rating && t('journalStars', { n: note.rating }), note.text].filter(Boolean).join(', ')}
        onPress={() => router.push({ pathname: '/note/[id]', params: { id: place.id } })}
      >
        <T v="heading">{place.name}</T>
        {note.rating > 0 && <Stars n={note.rating} />}
        {!!note.text && <T numberOfLines={4}>{note.text}</T>}
        <T v="small" color="textMuted">{formatDate(note.updatedAt, lang)}</T>
      </Card>
    );
  }
  return (
    <View style={styles.photos}>
      {Array.from({ length: PHOTO_COLUMNS }, (_, i) => {
        const p = row.photos[i];
        if (!p) return <View key={i} style={styles.photo} />;
        const place = getPlace(p.placeId, lang)?.name ?? '';
        return (
          <Pressable
            key={p.id} accessibilityRole="imagebutton"
            accessibilityLabel={[t('journalPhotoOf', { place, date: formatDate(p.createdAt, lang) }), p.caption].filter(Boolean).join('. ')}
            onPress={() => router.push({ pathname: '/photo/[id]', params: { id: p.id } })}
            style={({ pressed }) => [styles.photo, { backgroundColor: c.surfaceAlt }, pressed && styles.pressed]}
          >
            <Image source={{ uri: photoUri(p) }} recyclingKey={p.id} contentFit="cover" transition={150} style={StyleSheet.absoluteFill} />
          </Pressable>
        );
      })}
    </View>
  );
});

export default function JournalScreen() {
  const insets = useSafeAreaInsets();
  const { t, lang } = useT();
  const [section, setSection] = useState<Section>('visits');
  const visited = useApp((s) => s.visited);
  const photos = useApp((s) => s.photos);
  const notes = useApp((s) => s.notes);
  const favorites = useApp((s) => s.favorites);
  const rows = useMemo(
    () => journalRows(section, { visited, photos, notes, favorites }, lang),
    [section, visited, photos, notes, favorites, lang],
  );
  const empty = EMPTY[section];

  return (
    <FlatList
      data={rows}
      keyExtractor={(r) => r.key}
      renderItem={({ item }) => <JournalRow row={item} />}
      ListHeaderComponent={<JournalHeader section={section} onSection={setSection} />}
      ListEmptyComponent={
        <EmptyState
          icon={empty.icon} title={t(empty.title)} text={t(empty.text)}
          action={<Button title={t('journalExplore')} icon="compass-outline" onPress={() => router.navigate('/')} style={styles.action} />}
        />
      }
      contentContainerStyle={[styles.content, { paddingTop: insets.top + space.md }]}
    />
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 700, alignSelf: 'center', paddingHorizontal: space.lg, paddingBottom: space.xxl, gap: space.sm },
  date: { marginTop: space.sm },
  note: { gap: space.xs },
  photos: { flexDirection: 'row', gap: space.sm },
  photo: { flex: 1, aspectRatio: 1, borderRadius: radius.sm, overflow: 'hidden' },
  pressed: { opacity: 0.7 },
  action: { marginTop: space.sm },
});
