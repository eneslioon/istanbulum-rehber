import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Icon, ProgressBar, T } from '@/components/ui';
import type { Badge } from '@/core/progress';
import { space, useTheme } from '@/core/theme';
import { useT } from '@/i18n';

export const BadgeCard = memo(function BadgeCard({ badge: b }: { badge: Badge }) {
  const c = useTheme();
  const { t, lang } = useT();
  const status = t(b.unlocked ? 'journalBadgeUnlocked' : 'journalBadgeLocked');
  return (
    <View accessible accessibilityLabel={`${b.title[lang]}, ${status}. ${b.desc[lang]}. ${b.count}/${b.goal}`}>
      <Card style={styles.card}>
        <View style={[styles.icon, { backgroundColor: b.unlocked ? c.goldSoft : c.surfaceAlt, borderColor: b.unlocked ? c.goldFill : 'transparent' }]}>
          <T allowFontScaling={false} style={[styles.emoji, !b.unlocked && styles.locked]}>{b.icon}</T>
        </View>
        <View style={styles.body}>
          <View style={styles.row}>
            <T v="label" style={styles.flex}>{b.title[lang]}</T>
            <Icon name={b.unlocked ? 'checkmark-circle' : 'lock-closed-outline'} size={18} color={b.unlocked ? c.gold : c.textMuted} />
          </View>
          <T v="small" color="textMuted">{b.desc[lang]}</T>
          {!b.unlocked && (
            <View style={styles.row}>
              <View style={styles.flex}><ProgressBar pct={Math.round((b.count / b.goal) * 100)} /></View>
              <T v="small" color="textMuted">{b.count}/{b.goal}</T>
            </View>
          )}
        </View>
      </Card>
    </View>
  );
});

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md },
  icon: { width: 52, height: 52, borderRadius: 26, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 24, lineHeight: 32 },
  locked: { opacity: 0.45 },
  body: { flex: 1, gap: space.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flex: { flex: 1 },
});
