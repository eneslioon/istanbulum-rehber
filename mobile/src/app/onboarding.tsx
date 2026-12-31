import { useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, T } from '@/components/ui';
import { TOTAL_PLACES } from '@/core/data';
import { useApp } from '@/core/store';
import { space, useTheme } from '@/core/theme';
import { Field } from '@/features/journal/Field';
import { LanguageChips } from '@/features/journal/LanguageChips';
import { OnboardingArt } from '@/features/journal/OnboardingArt';
import { useT, type StringKey } from '@/i18n';

const PAGES: { title: StringKey; text: StringKey }[] = [
  { title: 'journalOb1', text: 'journalOb1Text' },
  { title: 'journalOb2', text: 'journalOb2Text' },
  { title: 'journalOb3', text: 'journalOb3Text' },
];

export default function OnboardingScreen() {
  const c = useTheme();
  const { t, lang } = useT();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const list = useRef<FlatList>(null);
  const [page, setPage] = useState(0);
  const [name, setName] = useState('');
  const pageRef = useRef(0);
  const last = page === PAGES.length - 1;

  // Keeps the page aligned when an iPad window is resized.
  useEffect(() => { list.current?.scrollToOffset({ offset: pageRef.current * width, animated: false }); }, [width]);

  const finish = () => {
    const s = useApp.getState();
    if (name.trim()) s.setName(name);
    s.finishOnboarding();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.root, { backgroundColor: c.bg, paddingTop: insets.top + space.sm }]}
    >
      <View style={styles.top}>
        <LanguageChips />
        <Pressable accessibilityRole="button" onPress={finish} style={styles.skip}>
          <T v="label" color="primary">{t('journalSkip')}</T>
        </Pressable>
      </View>
      <FlatList
        ref={list}
        style={styles.flex}
        data={PAGES}
        extraData={`${lang}${name}${width}`}
        keyExtractor={(p) => p.title}
        horizontal pagingEnabled bounces={false} showsHorizontalScrollIndicator={false}
        initialNumToRender={PAGES.length} keyboardShouldPersistTaps="handled"
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
        onScroll={(e) => {
          const { contentOffset, layoutMeasurement } = e.nativeEvent;
          pageRef.current = Math.min(PAGES.length - 1, Math.max(0, Math.round(contentOffset.x / layoutMeasurement.width)));
          setPage(pageRef.current);
        }}
        renderItem={({ item, index }) => (
          <ScrollView style={{ width }} contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
            <OnboardingArt page={index} />
            <T v="hero" style={styles.center}>{t(item.title)}</T>
            <T color="textMuted" style={styles.center}>{t(item.text, { places: TOTAL_PLACES })}</T>
            {index === PAGES.length - 1 && (
              <Field
                value={name} onChangeText={setName} maxLength={40} returnKeyType="done" autoComplete="given-name"
                accessibilityLabel={t('journalNameOptional')} placeholder={t('journalNameOptional')} style={styles.name}
              />
            )}
          </ScrollView>
        )}
      />
      <View style={[styles.bottom, { paddingBottom: insets.bottom + space.md }]}>
        <View accessible accessibilityLabel={t('journalPage', { n: page + 1, total: PAGES.length })} style={styles.dots}>
          {PAGES.map((p, i) => <View key={p.title} style={[styles.dot, { backgroundColor: i === page ? c.primary : c.textMuted }, i === page ? styles.active : styles.idle]} />)}
        </View>
        <Button
          title={t(last ? 'journalStart' : 'journalNext')}
          onPress={() => (last ? finish() : list.current?.scrollToIndex({ index: page + 1, animated: true }))}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: space.lg },
  skip: { minHeight: 44, minWidth: 44, paddingHorizontal: space.sm, alignItems: 'center', justifyContent: 'center' },
  page: { flexGrow: 1, justifyContent: 'center', gap: space.lg, padding: space.xl, width: '100%', maxWidth: 560, alignSelf: 'center' },
  center: { textAlign: 'center' },
  name: { marginTop: space.sm },
  bottom: { gap: space.lg, paddingHorizontal: space.xl, width: '100%', maxWidth: 560, alignSelf: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: space.sm, paddingVertical: space.xs },
  dot: { height: 8, borderRadius: 4 },
  active: { width: 24 },
  idle: { width: 8, opacity: 0.4 },
});
