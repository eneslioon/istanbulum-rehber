import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button, T } from '@/components/ui';
import { addPhoto, photoUri } from '@/core/photos';
import { useApp } from '@/core/store';
import { radius, space, useTheme } from '@/core/theme';
import { useT } from '@/i18n';

export function MyPhotos({ placeId }: { placeId: string }) {
  const c = useTheme();
  const { t } = useT();
  const all = useApp((s) => s.photos);
  const photos = useMemo(() => all.filter((p) => p.placeId === placeId), [all, placeId]);
  const [busy, setBusy] = useState(false);

  const add = async (source: 'camera' | 'library') => {
    setBusy(true);
    try {
      if ((await addPhoto(placeId, source)) === 'denied') {
        Alert.alert(t('permissionNeeded'), t('explorePhotoDenied'), [
          { text: t('cancel'), style: 'cancel' },
          { text: t('openSettings'), onPress: () => Linking.openSettings() },
        ]);
      }
    } catch {
      Alert.alert(t('explorePhotoFailed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <T v="heading" accessibilityRole="header">{t('explorePhotos')}</T>
      {photos.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.strip}>
          {photos.map((p) => (
            <Pressable
              key={p.id} accessibilityRole="imagebutton" accessibilityLabel={p.caption || t('exploreOpenPhoto')}
              onPress={() => router.push({ pathname: '/photo/[id]', params: { id: p.id } })}
            >
              <Image source={photoUri(p)} recyclingKey={p.id} contentFit="cover" style={[styles.photo, { backgroundColor: c.surfaceAlt }]} />
            </Pressable>
          ))}
        </ScrollView>
      ) : (
        <T color="textMuted">{t('explorePhotosEmpty')}</T>
      )}
      <View style={styles.actions}>
        <Button kind="secondary" icon="camera-outline" title={t('exploreCamera')} disabled={busy} onPress={() => add('camera')} style={styles.action} />
        <Button kind="secondary" icon="images-outline" title={t('exploreLibrary')} disabled={busy} onPress={() => add('library')} style={styles.action} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.md },
  strip: { gap: space.sm },
  photo: { width: 112, height: 112, borderRadius: radius.sm },
  actions: { flexDirection: 'row', gap: space.sm },
  action: { flex: 1, paddingHorizontal: space.sm },
});
