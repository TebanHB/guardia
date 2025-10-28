import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { useThemeColor } from '@/hooks/use-theme-color';

export type ThemedInputProps = TextInputProps & {
  lightColor?: string;
  darkColor?: string;
  lightPlaceholderColor?: string;
  darkPlaceholderColor?: string;
  lightBorderColor?: string;
  darkBorderColor?: string;
  type?: 'default' | 'outlined' | 'rounded';
};

export function ThemedInput({
  style,
  lightColor,
  darkColor,
  lightPlaceholderColor,
  darkPlaceholderColor,
  lightBorderColor,
  darkBorderColor,
  type = 'default',
  placeholderTextColor,
  ...rest
}: ThemedInputProps) {
  const color = useThemeColor({ light: lightColor, dark: darkColor }, 'text');
  const backgroundColor = useThemeColor({ light: '#ffffff', dark: '#1a1a1a' }, 'background');
  const borderColor = useThemeColor(
    { light: lightBorderColor || '#d1d5db', dark: darkBorderColor || '#374151' },
    'icon'
  );
  const defaultPlaceholderColor = useThemeColor(
    { light: lightPlaceholderColor || '#9ca3af', dark: darkPlaceholderColor || '#6b7280' },
    'icon'
  );

  return (
    <TextInput
      style={[
        styles.base,
        { color, backgroundColor, borderColor },
        type === 'default' ? styles.default : undefined,
        type === 'outlined' ? styles.outlined : undefined,
        type === 'rounded' ? styles.rounded : undefined,
        style,
      ]}
      placeholderTextColor={placeholderTextColor || defaultPlaceholderColor}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    fontSize: 16,
    lineHeight: 24,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  default: {
    borderWidth: 1,
    borderRadius: 4,
  },
  outlined: {
    borderWidth: 2,
    borderRadius: 8,
  },
  rounded: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
  },
});
