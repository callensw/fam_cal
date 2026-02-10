import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { Colors } from '../../constants/colors';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  intensity?: 'light' | 'medium' | 'heavy';
}

export function GlassCard({ children, style, intensity = 'medium' }: GlassCardProps) {
  const bgOpacity = intensity === 'light' ? 0.3 : intensity === 'heavy' ? 0.7 : 0.45;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: `rgba(40, 36, 60, ${bgOpacity})` },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.glass.border,
    overflow: 'hidden',
    padding: 16,
  },
});
