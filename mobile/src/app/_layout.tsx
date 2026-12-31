import { PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display/700Bold';
import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useApp } from '@/core/store';
import { fonts, useTheme } from '@/core/theme';
import { useT } from '@/i18n';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({ PlayfairDisplay_700Bold, PlusJakartaSans_400Regular, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold });
  const hydrated = useApp((s) => s.hydrated);
  const onboarded = useApp((s) => s.onboarded);
  const c = useTheme();
  const { t } = useT();
  const ready = (loaded || !!error) && hydrated;

  useEffect(() => { if (ready) SplashScreen.hideAsync(); }, [ready]);
  useEffect(() => { SystemUI.setBackgroundColorAsync(c.bg); }, [c.bg]);
  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style={c.dark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: c.bg },
          headerStyle: { backgroundColor: c.bg },
          headerTintColor: c.primary,
          headerTitleStyle: { fontFamily: fonts.bold, color: c.text },
          headerShadowVisible: false,
          headerBackTitle: t('back'),
          headerBackButtonDisplayMode: 'minimal',
        }}
      >
        <Stack.Protected guard={!onboarded}>
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        </Stack.Protected>
        <Stack.Protected guard={onboarded}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="place/[id]" options={{ headerShown: false }} />
          <Stack.Screen name="district/[id]" options={{ title: '' }} />
          <Stack.Screen name="route/[id]" options={{ title: '' }} />
          <Stack.Screen name="event/[id]" options={{ title: '' }} />
          <Stack.Screen name="kit" options={{ title: '' }} />
          <Stack.Screen name="badges" options={{ title: '' }} />
          <Stack.Screen name="settings" options={{ title: '' }} />
          <Stack.Screen name="note/[id]" options={{ title: '', presentation: 'modal' }} />
          <Stack.Screen name="photo/[id]" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
        </Stack.Protected>
      </Stack>
    </GestureHandlerRootView>
  );
}
