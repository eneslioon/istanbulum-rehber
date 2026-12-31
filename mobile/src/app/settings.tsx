import Constants from 'expo-constants';
import { Stack } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Alert, Linking, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card, Chip, T } from '@/components/ui';
import { deleteAllPhotoFiles } from '@/core/photos';
import { useApp, type ThemePref } from '@/core/store';
import { space } from '@/core/theme';
import { Field } from '@/features/journal/Field';
import { LanguageChips } from '@/features/journal/LanguageChips';
import { exportJournal } from '@/features/journal/logic';
import { useT, type StringKey } from '@/i18n';

const THEMES: { id: ThemePref; label: StringKey }[] = [
  { id: 'system', label: 'journalThemeSystem' },
  { id: 'light', label: 'journalThemeLight' },
  { id: 'dark', label: 'journalThemeDark' },
];

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card style={styles.group}>
      <T v="heading" accessibilityRole="header">{title}</T>
      {children}
    </Card>
  );
}

export default function SettingsScreen() {
  const { t, lang } = useT();
  const insets = useSafeAreaInsets();
  const theme = useApp((s) => s.theme);
  const { setName, setTheme } = useApp.getState();
  // The store trims the name, so the raw text is kept here while typing.
  const [name, setDraft] = useState(() => useApp.getState().name);
  const failed = () => Alert.alert(t('journalError'), t('journalErrorText'));

  const share = () => {
    Share.share({ title: t('journalExport'), message: exportJournal(useApp.getState(), lang) }).catch(failed);
  };
  const reset = () => {
    try {
      deleteAllPhotoFiles();
      useApp.getState().resetJournal();
      Alert.alert(t('journalResetDone'));
    } catch {
      failed();
    }
  };
  const confirmReset = () =>
    Alert.alert(t('journalResetTitle'), t('journalResetText'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('journalResetConfirm'), style: 'destructive', onPress: reset },
    ]);

  return (
    <>
      <Stack.Screen options={{ title: t('journalSettings') }} />
      <ScrollView
        automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xl }]}
      >
        <Group title={t('journalName')}>
          <Field
            value={name} onChangeText={(v) => { setDraft(v); setName(v); }} maxLength={40} returnKeyType="done" autoComplete="given-name"
            accessibilityLabel={t('journalName')} placeholder={t('journalNamePlaceholder')}
          />
        </Group>
        <Group title={t('journalLanguage')}><LanguageChips /></Group>
        <Group title={t('journalTheme')}>
          <View style={styles.chips}>
            {THEMES.map((x) => <Chip key={x.id} label={t(x.label)} selected={theme === x.id} onPress={() => setTheme(x.id)} />)}
          </View>
        </Group>
        <Group title={t('journalData')}>
          <T color="textMuted">{t('journalExportText')}</T>
          <Button kind="secondary" icon="share-outline" title={t('journalExport')} onPress={share} />
          <Button kind="danger" icon="trash-outline" title={t('journalReset')} onPress={confirmReset} />
        </Group>
        <Group title={t('journalPrivacy')}><T color="textMuted">{t('journalPrivacyText')}</T></Group>
        <Group title={t('journalSources')}>
          <T color="textMuted">{t('journalSourcesText')}</T>
          <Button
            kind="secondary" icon="open-outline" title={t('journalOsm')}
            onPress={() => { Linking.openURL('https://www.openstreetmap.org/copyright').catch(failed); }}
          />
        </Group>
        <T v="small" color="textMuted" style={styles.version}>{`İstanbul'um · ${t('journalVersion', { v: Constants.expoConfig?.version ?? '-' })}`}</T>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 700, alignSelf: 'center', padding: space.lg, gap: space.md },
  group: { gap: space.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  version: { textAlign: 'center', marginTop: space.sm },
});
