import { router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, EmptyState, Icon, IconButton, T } from '@/components/ui';
import { getPlace } from '@/core/data';
import { deletePhoto, photoUri } from '@/core/photos';
import { useApp } from '@/core/store';
import { space, useTheme } from '@/core/theme';
import type { UserPhoto } from '@/core/types';
import { goBack } from '@/features/journal/goBack';
import { formatDate } from '@/features/journal/logic';
import { ZoomableImage } from '@/features/journal/ZoomableImage';
import { useT } from '@/i18n';

function Viewer({ photo }: { photo: UserPhoto }) {
  const insets = useSafeAreaInsets();
  const { t, lang } = useT();
  const place = getPlace(photo.placeId, lang);
  const date = formatDate(photo.createdAt, lang);
  const uri = photoUri(photo);
  const failed = () => Alert.alert(t('journalError'), t('journalErrorText'));

  const share = () => { Sharing.shareAsync(uri).catch(failed); };
  const remove = () => {
    try {
      deletePhoto(photo);
      goBack();
    } catch {
      failed();
    }
  };
  const confirmDelete = () =>
    Alert.alert(t('journalPhotoDeleteTitle'), t('journalPhotoDeleteText'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('delete'), style: 'destructive', onPress: remove },
    ]);
  // Returns to the place page if the photo was opened from it, otherwise replaces the viewer with it.
  const openPlace = () => router.dismissTo({ pathname: '/place/[id]', params: { id: photo.placeId } });

  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style="light" />
      <ZoomableImage uri={uri} label={[t('journalPhotoOf', { place: place?.name ?? '', date }), photo.caption].filter(Boolean).join('. ')} />
      <View style={[styles.top, { paddingTop: insets.top + space.sm }]} pointerEvents="box-none">
        <IconButton name="close" label={t('close')} onPress={goBack} color="#fff" style={styles.button} />
        <View style={styles.flex} pointerEvents="none" />
        <IconButton name="share-outline" label={t('journalShare')} onPress={share} color="#fff" style={styles.button} />
        <IconButton name="trash-outline" label={t('journalPhotoDelete')} onPress={confirmDelete} color="#fff" style={styles.button} />
      </View>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + space.md }]} pointerEvents="box-none">
        {place && (
          <Pressable accessibilityRole="link" accessibilityLabel={t('journalOpenPlace', { place: place.name })} onPress={openPlace} style={styles.place}>
            <T v="heading" style={[styles.white, styles.shrink]}>{place.name}</T>
            <Icon name="chevron-forward" size={18} color="#fff" />
          </Pressable>
        )}
        {!!photo.caption && <T style={styles.white}>{photo.caption}</T>}
        <T v="small" style={styles.muted}>{date}</T>
      </View>
    </GestureHandlerRootView>
  );
}

export default function PhotoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useTheme();
  const { t } = useT();
  // A snapshot, so the closing animation after a delete does not flash the empty state.
  const [photo] = useState(() => useApp.getState().photos.find((p) => p.id === id));
  if (photo) return <Viewer photo={photo} />;
  return (
    <View style={[styles.missing, { backgroundColor: c.bg }]}>
      <EmptyState icon="image-outline" title={t('notFound')} action={<Button title={t('close')} onPress={goBack} />} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  flex: { flex: 1 },
  shrink: { flexShrink: 1 },
  missing: { flex: 1, justifyContent: 'center' },
  top: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', gap: space.sm, paddingHorizontal: space.lg },
  button: { backgroundColor: 'rgba(0,0,0,0.5)', borderColor: 'rgba(255,255,255,0.3)' },
  bottom: { position: 'absolute', bottom: 0, left: 0, right: 0, gap: space.xs, paddingHorizontal: space.lg, paddingTop: space.md, backgroundColor: 'rgba(0,0,0,0.55)' },
  place: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: space.xs, alignSelf: 'flex-start' },
  white: { color: '#fff' },
  muted: { color: 'rgba(255,255,255,0.8)' },
});
