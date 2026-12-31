import { View } from 'react-native';
import { Chip } from '@/components/ui';
import { useApp } from '@/core/store';
import { space } from '@/core/theme';

/** Language names stay in their own language so anyone can find theirs. */
export function LanguageChips() {
  const lang = useApp((s) => s.lang);
  const setLang = useApp((s) => s.setLang);
  return (
    <View style={{ flexDirection: 'row', gap: space.sm }}>
      <Chip label="Türkçe" selected={lang === 'tr'} onPress={() => setLang('tr')} />
      <Chip label="English" selected={lang === 'en'} onPress={() => setLang('en')} />
    </View>
  );
}
