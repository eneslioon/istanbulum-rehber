import { Tabs } from 'expo-router';
import { Icon, type IconName } from '@/components/ui';
import { fonts, useTheme } from '@/core/theme';
import { useT, type StringKey } from '@/i18n';

const TABS: { name: string; label: StringKey; icon: IconName; active: IconName }[] = [
  { name: 'index', label: 'tabExplore', icon: 'compass-outline', active: 'compass' },
  { name: 'map', label: 'tabMap', icon: 'map-outline', active: 'map' },
  { name: 'plan', label: 'tabPlan', icon: 'calendar-outline', active: 'calendar' },
  { name: 'journal', label: 'tabJournal', icon: 'book-outline', active: 'book' },
];

export default function TabsLayout() {
  const c = useTheme();
  const { t } = useT();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: c.bg },
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.textMuted,
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 11 },
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.border },
      }}
    >
      {TABS.map((x) => (
        <Tabs.Screen
          key={x.name}
          name={x.name}
          options={{ title: t(x.label), tabBarIcon: ({ focused, color, size }) => <Icon name={focused ? x.active : x.icon} color={color as string} size={size} /> }}
        />
      ))}
    </Tabs>
  );
}
