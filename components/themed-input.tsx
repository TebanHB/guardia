import { useState } from 'react';
import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { useThemeColor } from '@/hooks/use-theme-color';

export type ThemedInputProps = TextInputProps & {
  lightColor?: string;
  darkColor?: string;
  lightPlaceholderColor?: string;
  darkPlaceholderColor?: string;
  lightBorderColor?: string;
  darkBorderColor?: string;
  lightFocusBorderColor?: string;
  darkFocusBorderColor?: string;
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
  lightFocusBorderColor,
  darkFocusBorderColor,
  type = 'default',
  placeholderTextColor,
  onFocus,
  onBlur,
  ...rest
}: ThemedInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  const color = useThemeColor({ light: lightColor, dark: darkColor }, 'text');
  const backgroundColor = useThemeColor({ light: '#ffffff', dark: '#1a1a1a' }, 'background');

  const defaultBorderColor = useThemeColor(
    { light: lightBorderColor || '#d1d5db', dark: darkBorderColor || '#374151' },
    'icon'
  );

  const focusBorderColor = useThemeColor(
    { light: lightFocusBorderColor || '#10b981', dark: darkFocusBorderColor || '#10b981' },
    'tint'
  );

  const borderColor = isFocused ? focusBorderColor : defaultBorderColor;

  const defaultPlaceholderColor = useThemeColor(
    { light: lightPlaceholderColor || '#9ca3af', dark: darkPlaceholderColor || '#6b7280' },
    'icon'
  );

  const handleFocus = (e: any) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    onBlur?.(e);
  };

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
      onFocus={handleFocus}
      onBlur={handleBlur}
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
