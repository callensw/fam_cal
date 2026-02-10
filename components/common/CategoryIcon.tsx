import React from 'react';
import { Text, View, StyleSheet } from 'react-native';

interface CategoryIconProps {
  icon: string;
  size?: number;
  color?: string;
}

const ICON_MAP: Record<string, string> = {
  'baby-bottle': '\uD83C\uDF7C',
  'briefcase': '\uD83D\uDCBC',
  'wine': '\uD83C\uDF77',
  'house': '\uD83C\uDFE0',
  'dollar-sign': '\uD83D\uDCB0',
  'people': '\uD83D\uDC68\u200D\uD83D\uDC69\u200D\uD83D\uDC67',
};

export function CategoryIcon({ icon, size = 20, color }: CategoryIconProps) {
  const emoji = ICON_MAP[icon];

  if (emoji) {
    return (
      <Text style={{ fontSize: size - 2 }}>{emoji}</Text>
    );
  }

  // Fallback circle
  return (
    <View
      style={[
        styles.fallback,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color ?? '#888',
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  fallback: {
    opacity: 0.8,
  },
});
