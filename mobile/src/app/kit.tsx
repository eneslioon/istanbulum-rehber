import { Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Button, Card, Icon, T } from '@/components/ui';
import { fonts, space, useTheme } from '@/core/theme';
import { usePlanActions } from '@/features/plan/actions';
import { KIT, type KitSection } from '@/features/plan/kitContent';
import { richRuns } from '@/features/plan/logic';
import { Note, Page, styles as shared } from '@/features/plan/parts';
import { useT } from '@/i18n';

export default function KitScreen() {
  const { t } = useT();
  return (
    <Page>
      <Stack.Screen options={{ title: t('planKit') }} />
      <View style={styles.gap}>
        <T v="title">{t('planKitTitle')}</T>
        <T color="textMuted">{t('planKitDesc')}</T>
      </View>
      <Note text={t('planKitNote')} />
      <View style={styles.gap}>
        {KIT.map((s, i) => <Section key={s.id} section={s} initiallyOpen={i === 0} />)}
      </View>
    </Page>
  );
}

function Section({ section, initiallyOpen }: { section: KitSection; initiallyOpen: boolean }) {
  const c = useTheme();
  const { t, lang } = useT();
  const { call } = usePlanActions();
  const [open, setOpen] = useState(initiallyOpen);
  const { title, text } = section.content[lang];
  const { phone } = section;
  return (
    <Card style={styles.card}>
      <Pressable
        accessibilityRole="button" accessibilityLabel={title} accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)} style={[shared.row, styles.head]}
      >
        <Icon name={section.icon} size={24} color={c.primary} />
        <T v="heading" style={shared.flex}>{title}</T>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} color={c.textMuted} />
      </Pressable>
      {open && (
        <T selectable style={styles.text}>
          {richRuns(text).map((r, i) => (r.bold ? <T key={i} style={styles.bold}>{r.text}</T> : r.text))}
        </T>
      )}
      {/* Stays visible when collapsed: a phone number should not need hunting for. */}
      {phone && (
        <Button kind="secondary" icon="call-outline" title={t('planCall', { label: phone.label })} onPress={() => call(phone.number)} style={styles.call} />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  gap: { gap: space.md },
  card: { paddingVertical: space.xs },
  head: { minHeight: 56 },
  text: { lineHeight: 25, paddingBottom: space.md },
  bold: { fontFamily: fonts.bold, lineHeight: 25 },
  call: { marginBottom: space.md },
});
