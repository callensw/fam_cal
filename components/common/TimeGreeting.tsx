import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getTimeGreeting, formatDate } from '../../lib/date-utils';
import { Colors } from '../../constants/colors';

interface TimeGreetingProps {
  userName: string;
}

function getGreetingEmoji(): string {
  const hour = new Date().getHours();
  if (hour < 12) return '\u2600\uFE0F';  // sun
  if (hour < 17) return '\u26C5';          // sun behind cloud
  if (hour < 21) return '\uD83C\uDF19';   // crescent moon
  return '\uD83C\uDF1F';                   // star
}

export function TimeGreeting({ userName }: TimeGreetingProps) {
  const greeting = getTimeGreeting();
  const emoji = getGreetingEmoji();
  const today = formatDate(new Date());

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>
        {greeting}, {userName} {emoji}
      </Text>
      <Text style={styles.date}>{today}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  greeting: {
    fontSize: 26,
    fontWeight: '700',
    color: Colors.dark.text,
    letterSpacing: -0.5,
  },
  date: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    marginTop: 4,
  },
});
