import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconButton, T, type IconName } from '@/components/ui';
import { useApp } from '@/core/store';
import { radius, space, useTheme } from '@/core/theme';
import { useT } from '@/i18n';

/** Scrolling detail page, capped at a readable width on iPad. */
export function Page({ children }: { children: ReactNode }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[styles.column, styles.page, { paddingBottom: bottom + space.xl }]}>
      {children}
    </ScrollView>
  );
}

export function Segmented<K extends string>({ value, options, onChange }: { value: K; options: { id: K; label: string }[]; onChange: (id: K) => void }) {
  const c = useTheme();
  return (
    <View accessibilityRole="tablist" style={[styles.segments, { backgroundColor: c.surfaceAlt }]}>
      {options.map((o) => {
        const selected = o.id === value;
        return (
          <Pressable
            key={o.id} accessibilityRole="tab" accessibilityState={{ selected }} onPress={() => onChange(o.id)}
            style={[styles.segment, selected && { backgroundColor: c.surface }]}
          >
            <T v="label" color={selected ? 'text' : 'textMuted'}>{o.label}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Fact({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  const c = useTheme();
  return (
    <View accessible style={styles.fact}>
      <Icon name={icon} color={c.primary} />
      <View style={styles.flex}>
        <T v="small" color="textMuted">{label}</T>
        <T v="label">{value}</T>
      </View>
    </View>
  );
}

export function Note({ text }: { text: string }) {
  const c = useTheme();
  return (
    <View accessible style={[styles.note, { backgroundColor: c.goldSoft }]}>
      <Icon name="information-circle-outline" size={18} color={c.gold} />
      <T v="small" color="gold" style={styles.flex}>{text}</T>
    </View>
  );
}

export function SaveEventButton({ id }: { id: string }) {
  const saved = useApp((s) => s.savedEvents.includes(id));
  const toggle = useApp((s) => s.toggleSavedEvent);
  const c = useTheme();
  const { t } = useT();
  return (
    <IconButton
      name={saved ? 'bookmark' : 'bookmark-outline'} label={t(saved ? 'planUnsaveEvent' : 'planSaveEvent')}
      active={saved} color={saved ? c.gold : undefined} onPress={() => toggle(id)}
    />
  );
}

export const styles = StyleSheet.create({
  flex: { flex: 1 },
  column: { width: '100%', maxWidth: 700, alignSelf: 'center', paddingHorizontal: space.lg },
  page: { paddingTop: space.sm, gap: space.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  segments: { flexDirection: 'row', borderRadius: radius.pill, padding: 4 },
  segment: { flex: 1, minHeight: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  fact: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  note: { flexDirection: 'row', gap: space.sm, alignItems: 'center', borderRadius: radius.sm, padding: space.md },
});
