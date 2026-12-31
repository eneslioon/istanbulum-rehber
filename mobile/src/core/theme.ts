import { useColorScheme } from 'react-native';
import { useApp } from './store';

const light = {
  dark: false,
  bg: '#f3f7fa', surface: '#ffffff', surfaceAlt: '#e6eef4', text: '#0e2235', textMuted: '#4d6177',
  border: 'rgba(12,59,94,0.12)', primary: '#0c3b5e', onPrimary: '#ffffff',
  gold: '#8a6512', goldFill: '#c99a2e', goldSoft: 'rgba(201,154,46,0.16)',
  green: '#047857', greenFill: '#10b981', greenSoft: 'rgba(16,185,129,0.14)', danger: '#be123c',
};
export type Theme = typeof light;
const dark: Theme = {
  dark: true,
  bg: '#07121e', surface: '#0d1d2f', surfaceAlt: '#16304c', text: '#edf4fb', textMuted: '#9db3ca',
  border: 'rgba(147,171,196,0.18)', primary: '#38bdf8', onPrimary: '#07121e',
  gold: '#f4c44e', goldFill: '#f4c44e', goldSoft: 'rgba(244,196,78,0.16)',
  green: '#34d399', greenFill: '#34d399', greenSoft: 'rgba(52,211,153,0.16)', danger: '#fb7185',
};
export const THEMES = { light, dark };

export function useTheme(): Theme {
  const pref = useApp((s) => s.theme);
  const system = useColorScheme();
  return (pref === 'system' ? system : pref) === 'dark' ? dark : light;
}

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 10, md: 16, lg: 22, pill: 999 };
export const fonts = {
  title: 'PlayfairDisplay_700Bold',
  body: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
};
