import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AnimatedPressable } from '../ui/AnimatedPressable';
import { CategoryIcon } from '../common/CategoryIcon';
import { CalendarEvent } from '../../stores/eventStore';
import { getCategoryById, DEFAULT_CATEGORIES } from '../../constants/categories';
import { Colors } from '../../constants/colors';
import { formatTime, parseISO } from '../../lib/date-utils';

interface EventCardProps {
  event: CalendarEvent;
  onPress: (event: CalendarEvent) => void;
  compact?: boolean;
}

export function EventCard({ event, onPress, compact = false }: EventCardProps) {
  const category = event.category_id
    ? (getCategoryById(event.category_id) ?? DEFAULT_CATEGORIES[0])
    : null;
  const color = category?.color ?? Colors.dark.accent;

  if (compact) {
    return (
      <AnimatedPressable
        style={[styles.compactContainer, { borderLeftColor: color }]}
        onPress={() => onPress(event)}
      >
        <Text style={styles.compactTime}>
          {event.all_day ? 'All day' : formatTime(event.start_time)}
        </Text>
        <Text style={styles.compactTitle} numberOfLines={1}>
          {event.title}
        </Text>
      </AnimatedPressable>
    );
  }

  return (
    <AnimatedPressable
      style={[styles.container, { borderLeftColor: color }]}
      onPress={() => onPress(event)}
    >
      <View style={styles.header}>
        {category && (
          <CategoryIcon icon={category.icon} size={16} color={color} />
        )}
        <Text style={styles.time}>
          {event.all_day
            ? 'All day'
            : `${formatTime(event.start_time)}${
                event.end_time ? ` \u2013 ${formatTime(event.end_time)}` : ''
              }`}
        </Text>
      </View>
      <Text style={styles.title}>{event.title}</Text>
      {event.location ? (
        <Text style={styles.location}>{event.location}</Text>
      ) : null}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.dark.card,
    borderRadius: 12,
    borderLeftWidth: 3,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  time: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    fontWeight: '500',
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.dark.text,
  },
  location: {
    fontSize: 12,
    color: Colors.dark.textMuted,
    marginTop: 4,
  },

  // Compact variant
  compactContainer: {
    backgroundColor: Colors.dark.card,
    borderRadius: 8,
    borderLeftWidth: 3,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  compactTime: {
    fontSize: 11,
    color: Colors.dark.textSecondary,
    fontWeight: '500',
    width: 56,
  },
  compactTitle: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.dark.text,
    flex: 1,
  },
});
