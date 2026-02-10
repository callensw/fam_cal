import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getTimeOfDayGradient } from '../../constants/colors';

interface GradientBackgroundProps {
  children: React.ReactNode;
  colors?: string[];
}

export function GradientBackground({ children, colors }: GradientBackgroundProps) {
  const [gradientColors, setGradientColors] = useState<string[]>(
    colors || getTimeOfDayGradient()
  );

  useEffect(() => {
    if (colors) return;
    // Refresh gradient every 10 minutes
    const interval = setInterval(() => {
      setGradientColors(getTimeOfDayGradient());
    }, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [colors]);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={gradientColors as [string, string, ...string[]]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <View style={styles.overlay} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 13, 26, 0.55)',
  },
});
