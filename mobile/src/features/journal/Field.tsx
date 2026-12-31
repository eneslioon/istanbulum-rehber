import { StyleSheet, TextInput, type TextInputProps } from 'react-native';
import { fonts, radius, space, useTheme } from '@/core/theme';

export function Field({ style, ...rest }: TextInputProps) {
  const c = useTheme();
  return (
    <TextInput
      placeholderTextColor={c.textMuted}
      selectionColor={c.primary}
      maxFontSizeMultiplier={1.5}
      keyboardAppearance={c.dark ? 'dark' : 'light'}
      {...rest}
      style={[styles.input, { backgroundColor: c.surface, borderColor: c.border, color: c.text }, style]}
    />
  );
}

const styles = StyleSheet.create({
  input: { minHeight: 48, borderRadius: radius.sm, borderWidth: 1, paddingHorizontal: space.md, paddingVertical: space.md, fontFamily: fonts.body, fontSize: 16 },
});
