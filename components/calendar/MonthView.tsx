import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AnimatedPressable } from '../ui/AnimatedPressable';
import { Colors } from '../../constants/colors';
import {
  getMonthGrid,
  isSameDay,
  isSameMonth,
  isToday,
  format,
} from '../../lib/date-utils';
import { CalendarEvent } from '../../stores/eventStore';
import { getCategoryById, DEFAULT_CATEGORIES } from '../../constants/categories';

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface MonthViewProps {
  currentMonth: Date;
  selectedDate: Date;
  events: CalendarEvent[];
  onSelectDate: (date: Date) => void;
  onLongPressDate: (date: Date) => void;
}

export function MonthView({
  currentMonth,
  selectedDate,
  events,
  onSelectDate,
  onLongPressDate,
}: MonthViewProps) {
  const days = useMemo(() => getMonthGrid(currentMonth), [currentMonth]);

  // Build a map: "YYYY-MM-DD" → array of category colors for dot indicators
  const eventDotMap = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const ev of events) {
      const key = ev.start_time.split('T')[0];
      if (!map[key]) map[key] = [];
      const cat = ev.category_id ? getCategoryById(ev.category_id) : null;
      const color = cat?.color ?? Colors.dark.accent;
      if (map[key].length < 3 && !map[key].includes(color)) {
        map[key].push(color);
      }
    }
    return map;
  }, [events]);

  return (
    <View style={styles.container}>
      {/* Weekday header */}
      <View style={styles.weekdayRow}>
        {WEEKDAY_LABELS.map((label) => (
          <View key={label} style={styles.weekdayCell}>
            <Text style={styles.weekdayText}>{label}</Text>
          </View>
        ))}
      </View>

      {/* Day grid */}
      <View style={styles.grid}>
        {days.map((day, idx) => {
          const dateKey = format(day, 'yyyy-MM-dd');
          const inMonth = isSameMonth(day, currentMonth);
          const selected = isSameDay(day, selectedDate);
          const today = isToday(day);
          const dots = eventDotMap[dateKey] ?? [];

          return (
            <AnimatedPressable
              key={idx}
              style={[
                styles.dayCell,
                selected ? styles.dayCellSelected : undefined,
                today && !selected ? styles.dayCellToday : undefined,
              ]}
              onPress={() => onSelectDate(day)}
              onLongPress={() => onLongPressDate(day)}
              haptic
              scale={0.94}
            >
              <Text
                style={[
                  styles.dayText,
                  !inMonth ? styles.dayTextOutside : undefined,
                  selected ? styles.dayTextSelected : undefined,
                  today && !selected ? styles.dayTextToday : undefined,
                ]}
              >
                {format(day, 'd')}
              </Text>
              {dots.length > 0 && (
                <View style={styles.dotsRow}>
                  {dots.map((c, i) => (
                    <View
                      key={i}
                      style={[styles.dot, { backgroundColor: c }]}
                    />
                  ))}
                </View>
              )}
            </AnimatedPressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 8,
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
  },
  weekdayText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.dark.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  dayCellSelected: {
    backgroundColor: Colors.dark.accent,
  },
  dayCellToday: {
    borderWidth: 1.5,
    borderColor: Colors.dark.accent,
  },
  dayText: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.dark.text,
  },
  dayTextOutside: {
    color: Colors.dark.textMuted,
    opacity: 0.5,
  },
  dayTextSelected: {
    color: '#fff',
    fontWeight: '700',
  },
  dayTextToday: {
    color: Colors.dark.accent,
    fontWeight: '700',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 3,
    marginTop: 2,
    position: 'absolute',
    bottom: 6,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
});
