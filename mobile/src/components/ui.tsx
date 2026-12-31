import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextProps, type ViewStyle } from 'react-native';
import { CATEGORIES, placeImage } from '@/core/data';
import { fonts, radius, space, useTheme, type Theme } from '@/core/theme';
import type { Place } from '@/core/types';

export type IconName = ComponentProps<typeof Ionicons>['name'];
export function Icon({ name, size = 20, color }: { name: IconName; size?: number; color?: string }) {
  const c = useTheme();
  return <Ionicons name={name} size={size} color={color ?? c.text} />;
}

const VARIANTS = {
  hero: { fontFamily: fonts.title, fontSize: 30, lineHeight: 37 },
  title: { fontFamily: fonts.title, fontSize: 22, lineHeight: 28 },
  heading: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 23 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23 },
  label: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 19 },
  small: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
} as const;
type ColorKey = Exclude<keyof Theme, 'dark'>;
/** All app text. Uses Dynamic Type, capped so layouts hold. */
export function T({ v = 'body', color = 'text', style, ...rest }: TextProps & { v?: keyof typeof VARIANTS; color?: ColorKey }) {
  const c = useTheme();
  return (
    <Text
      maxFontSizeMultiplier={1.5}
      accessibilityRole={v === 'hero' || v === 'title' ? 'header' : undefined}
      {...rest}
      style={[VARIANTS[v], { color: c[color] }, style]}
    />
  );
}

export function Card({ children, style, onPress, label }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; label?: string }) {
  const c = useTheme();
  const base = [styles.card, { backgroundColor: c.surface, borderColor: c.border }, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [base, pressed && styles.pressed]}>
      {children}
    </Pressable>
  );
}

export function Button({ title, onPress, icon, kind = 'primary', disabled, style }: {
  title: string; onPress: () => void; icon?: IconName; kind?: 'primary' | 'secondary' | 'success' | 'danger'; disabled?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const c = useTheme();
  const [bg, fg] = {
    primary: [c.primary, c.onPrimary], secondary: [c.surfaceAlt, c.text], success: [c.greenSoft, c.green], danger: ['transparent', c.danger],
  }[kind];
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={title} accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: bg, opacity: disabled ? 0.45 : 1 }, pressed && styles.pressed, style]}
    >
      {icon && <Ionicons name={icon} size={18} color={fg} />}
      <Text maxFontSizeMultiplier={1.4} style={[VARIANTS.label, { color: fg, flexShrink: 1, textAlign: 'center' }]}>{title}</Text>
    </Pressable>
  );
}

/** 44pt round icon button; `label` is required for screen readers. */
export function IconButton({ name, label, onPress, active, color, style }: {
  name: IconName; label: string; onPress: () => void; active?: boolean; color?: string; style?: StyleProp<ViewStyle>;
}) {
  const c = useTheme();
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={label} accessibilityState={active === undefined ? undefined : { selected: active }} onPress={onPress}
      style={({ pressed }) => [styles.iconButton, { backgroundColor: c.surface, borderColor: c.border }, pressed && styles.pressed, style]}
    >
      <Ionicons name={name} size={20} color={color ?? c.text} />
    </Pressable>
  );
}

export function Chip({ label, selected, onPress, icon }: { label: string; selected?: boolean; onPress: () => void; icon?: IconName }) {
  const c = useTheme();
  const fg = selected ? c.onPrimary : c.text;
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!selected }} onPress={onPress} hitSlop={4}
      style={({ pressed }) => [styles.chip, { backgroundColor: selected ? c.primary : c.surface, borderColor: selected ? c.primary : c.border }, pressed && styles.pressed]}
    >
      {icon && <Ionicons name={icon} size={15} color={fg} />}
      <Text maxFontSizeMultiplier={1.4} style={[VARIANTS.label, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function Tag({ label, tone = 'neutral' }: { label: string; tone?: 'neutral' | 'green' | 'gold' }) {
  const c = useTheme();
  const [bg, fg] = { neutral: [c.surfaceAlt, c.textMuted], green: [c.greenSoft, c.green], gold: [c.goldSoft, c.gold] }[tone];
  return (
    <View style={[styles.tag, { backgroundColor: bg }]}>
      <Text maxFontSizeMultiplier={1.4} style={[VARIANTS.small, { color: fg }]}>{label}</Text>
    </View>
  );
}

export function ProgressBar({ pct, label }: { pct: number; label?: string }) {
  const c = useTheme();
  return (
    <View
      accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: pct }}
      style={[styles.track, { backgroundColor: c.surfaceAlt }]}
    >
      <View style={{ width: `${pct}%`, height: '100%', borderRadius: 4, backgroundColor: c.greenFill }} />
    </View>
  );
}

/** Place photo, or a category icon for the places that have no photo. Size it with `style`. */
export function PlaceImage({ place, style, iconSize = 34 }: { place: Pick<Place, 'id' | 'category'>; style?: StyleProp<ViewStyle>; iconSize?: number }) {
  const c = useTheme();
  const src = placeImage(place.id);
  return (
    <View style={[{ backgroundColor: c.surfaceAlt, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }, style]}>
      {src ? (
        <Image source={src as number} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} recyclingKey={place.id} accessible={false} />
      ) : (
        <Ionicons name={CATEGORIES.find((x) => x.id === place.category)?.icon as IconName} size={iconSize} color={c.textMuted} />
      )}
    </View>
  );
}

export function EmptyState({ icon, title, text, action }: { icon: IconName; title: string; text?: string; action?: ReactNode }) {
  const c = useTheme();
  return (
    <View style={styles.empty}>
      <Ionicons name={icon} size={40} color={c.textMuted} />
      <T v="heading" style={styles.center}>{title}</T>
      {text && <T color="textMuted" style={styles.center}>{text}</T>}
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth, padding: space.lg },
  pressed: { opacity: 0.7 },
  button: { minHeight: 48, paddingHorizontal: space.lg, paddingVertical: space.sm, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm },
  iconButton: { width: 44, height: 44, borderRadius: 22, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  chip: { minHeight: 40, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  tag: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: radius.pill, alignSelf: 'flex-start' },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  empty: { alignItems: 'center', gap: space.sm, padding: space.xxl },
  center: { textAlign: 'center' },
});
