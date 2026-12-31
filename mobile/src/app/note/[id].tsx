import { Stack, useLocalSearchParams, usePreventRemove } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, EmptyState, Icon, T } from '@/components/ui';
import { getPlace } from '@/core/data';
import { useApp } from '@/core/store';
import { space } from '@/core/theme';
import type { Place } from '@/core/types';
import { Field } from '@/features/journal/Field';
import { goBack } from '@/features/journal/goBack';
import { StarInput } from '@/features/journal/Stars';
import { useT } from '@/i18n';

function NoteEditor({ place }: { place: Place }) {
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const [saved] = useState(() => useApp.getState().notes[place.id]);
  const [rating, setRating] = useState(saved?.rating ?? 0);
  const [text, setText] = useState(saved?.text ?? '');
  const [leaving, setLeaving] = useState(false);
  const dirty = rating !== (saved?.rating ?? 0) || text.trim() !== (saved?.text ?? '');

  const allowLeaving = usePreventRemove(dirty && !leaving, ({ repeat }) =>
    Alert.alert(t('journalDiscardTitle'), t('journalDiscardText'), [
      { text: t('journalKeepEditing'), style: 'cancel' },
      { text: t('journalDiscard'), style: 'destructive', onPress: () => { setLeaving(true); repeat(); } },
    ]),
  );
  const store = (r: number, body: string) => {
    useApp.getState().setNote(place.id, r, body);
    setLeaving(true);
    allowLeaving();
    goBack();
  };
  const confirmDelete = () =>
    Alert.alert(t('journalNoteDeleteTitle'), t('journalNoteDeleteText'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('delete'), style: 'destructive', onPress: () => store(0, '') },
    ]);

  return (
    // iOS uses the scroll view's own keyboard insets, which also work inside a modal sheet.
    <KeyboardAvoidingView style={styles.flex} behavior="padding" enabled={Platform.OS === 'android'}>
      <ScrollView
        automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive"
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xl }]}
      >
        <T v="title">{place.name}</T>
        <View style={styles.group}>
          <T v="label" color="textMuted">{t('journalRating')}</T>
          <StarInput value={rating} onChange={setRating} />
        </View>
        <View style={styles.group}>
          <T v="label" color="textMuted">{t('journalNoteText')}</T>
          <Field
            multiline value={text} onChangeText={setText} maxLength={4000} scrollEnabled={false} textAlignVertical="top"
            accessibilityLabel={t('journalNoteText')} placeholder={t('journalNotePlaceholder')} style={styles.text}
          />
        </View>
        <Button title={t('save')} icon="checkmark" disabled={!dirty} onPress={() => store(rating, text)} />
        {saved && <Button kind="danger" icon="trash-outline" title={t('journalNoteDelete')} onPress={confirmDelete} />}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default function NoteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useT();
  const place = getPlace(id, lang);
  return (
    <>
      <Stack.Screen
        options={{
          title: t('journalNoteTitle'),
          headerLeft: () => (
            <Pressable accessibilityRole="button" accessibilityLabel={t('close')} onPress={goBack} style={styles.close}>
              <Icon name="close" size={24} />
            </Pressable>
          ),
        }}
      />
      {place ? <NoteEditor key={id} place={place} /> : <EmptyState icon="help-circle-outline" title={t('notFound')} action={<Button title={t('close')} onPress={goBack} />} />}
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', maxWidth: 700, alignSelf: 'center', padding: space.lg, gap: space.lg },
  group: { gap: space.sm },
  text: { minHeight: 160, lineHeight: 23 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
