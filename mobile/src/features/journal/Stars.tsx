import { Pressable, StyleSheet, View } from 'react-native';
import { Icon } from '@/components/ui';
import { useTheme } from '@/core/theme';
import { useT } from '@/i18n';

const STARS = [1, 2, 3, 4, 5];

export function Stars({ n, size = 14 }: { n: number; size?: number }) {
  const c = useTheme();
  const { t } = useT();
  return (
    <View accessible accessibilityLabel={t('journalStars', { n })} style={styles.row}>
      {STARS.map((i) => <Icon key={i} name={i <= n ? 'star' : 'star-outline'} size={size} color={i <= n ? c.goldFill : c.textMuted} />)}
    </View>
  );
}

/** Tapping the current rating again clears it. Screen readers get one adjustable control. */
export function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const c = useTheme();
  const { t } = useT();
  return (
    <View
      accessible accessibilityRole="adjustable" accessibilityLabel={t('journalRating')}
      accessibilityValue={{ text: value ? t('journalStars', { n: value }) : t('journalRatingNone') }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => onChange(Math.min(5, Math.max(0, value + (e.nativeEvent.actionName === 'increment' ? 1 : -1))))}
      style={styles.row}
    >
      {STARS.map((i) => (
        <Pressable key={i} testID={`star-${i}`} onPress={() => onChange(i === value ? 0 : i)} style={styles.star}>
          <Icon name={i <= value ? 'star' : 'star-outline'} size={32} color={i <= value ? c.goldFill : c.textMuted} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 2 },
  star: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
});
