import { StyleSheet, View } from 'react-native';
import { PlaceImage, T } from '@/components/ui';
import { DISTRICTS, getPlace } from '@/core/data';
import { getBadges } from '@/core/progress';
import { radius, space, useTheme } from '@/core/theme';

const PHOTOS = ['fatih-ayasofya', 'galata-kulesi', 'uskudar-kiz-kulesi'].flatMap((id) => getPlace(id, 'tr') ?? []);
const BADGES = getBadges(new Set(), 0).filter((b) => ['first', 'bosphorus', 'photo', 'museum', 'islands', 'nature'].includes(b.id));
const GREEN = new Set(['Fatih', 'Beyoğlu', 'Beşiktaş', 'Üsküdar', 'Kadıköy', 'Sarıyer', 'Adalar', 'Eyüpsultan', 'Şişli']);
const lats = DISTRICTS.map((d) => d.center[0]);
const lngs = DISTRICTS.map((d) => d.center[1]);
const [south, north, west, east] = [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)];

/** Decorative only, hidden from screen readers. */
export function OnboardingArt({ page }: { page: number }) {
  const c = useTheme();
  return (
    <View style={styles.box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {page === 0 && (
        <View style={styles.photos}>
          {PHOTOS.map((p, i) => <PlaceImage key={p.id} place={p} style={[styles.photo, i === 1 && styles.tall]} />)}
        </View>
      )}
      {page === 1 && (
        <View style={[styles.map, { backgroundColor: c.surface, borderColor: c.border }]}>
          <View style={styles.plot}>
            {DISTRICTS.map((d) => {
              const on = GREEN.has(d.name);
              return (
                <View
                  key={d.id}
                  style={[styles.dot, {
                    left: `${((d.center[1] - west) / (east - west)) * 100}%`,
                    top: `${((north - d.center[0]) / (north - south)) * 100}%`,
                    backgroundColor: on ? c.greenFill : c.surfaceAlt, borderColor: on ? c.green : c.border,
                  }]}
                />
              );
            })}
          </View>
        </View>
      )}
      {page === 2 && (
        <View style={styles.badges}>
          {BADGES.map((b) => (
            <View key={b.id} style={[styles.badge, { backgroundColor: c.goldSoft, borderColor: c.goldFill }]}>
              <T allowFontScaling={false} style={styles.emoji}>{b.icon}</T>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { height: 220, width: '100%', maxWidth: 420, alignSelf: 'center', justifyContent: 'center' },
  photos: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  photo: { flex: 1, height: 170, borderRadius: radius.md },
  tall: { height: 220 },
  map: { flex: 1, borderRadius: radius.lg, borderWidth: 1, padding: space.xl },
  plot: { flex: 1 },
  dot: { position: 'absolute', width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, marginLeft: -9, marginTop: -9 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.md, paddingHorizontal: space.xl },
  badge: { width: 76, height: 76, borderRadius: 38, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 34, lineHeight: 44 },
});
