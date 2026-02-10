import React, { useMemo } from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { AnimatedPressable } from '../ui/AnimatedPressable';
import { Colors } from '../../constants/colors';
import {
  getWeekDays,
  isSameDay,
  isToday,
  format,
  parseISO,
  getDayHours,
  differenceInMinutes,
} from '../../lib/date-utils';
import { CalendarEvent } from '../../stores/eventStore';
import { getCategoryById } from '../../constants/categories';

const HOUR_HEIGHT = 60;

interface WeekViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  onSelectDate: (date: Date) => void;
  onPressEvent: (event: CalendarEvent) => void;
  onLongPressDate: (date: Date) => void;
}

export function WeekView({
  currentDate,
  events,
  onSelectDate,
  onPressEvent,
  onLongPressDate,
}: WeekViewProps) {
  const weekDays = useMemo(() => getWeekDays(currentDate), [currentDate]);
  const hours = getDayHours();

  return (
    <View style={styles.container}>
      {/* Day header row */}
      <View style={styles.headerRow}>
        <View style={styles.timeGutter} />
        {weekDays.map((day, idx) => {
          const today = isToday(day);
          return (
            <AnimatedPressable
              key={idx}
              style={[styles.dayHeader, today ? styles.dayHeaderToday : undefined]}
              onPress={() => onSelectDate(day)}
              onLongPress={() => onLongPressDate(day)}
            >
              <Text style={[styles.dayLabel, today ? styles.dayLabelToday : undefined]}>
                {format(day, 'EEE')}
              </Text>
              <Text
                style={[styles.dayNumber, today ? styles.dayNumberToday : undefined]}
              >
                {format(day, 'd')}
              </Text>
            </AnimatedPressable>
          );
        })}
      </View>

      {/* Scrollable time grid */}
      <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
        <View style={styles.gridContainer}>
          {/* Hour lines */}
          {hours.map((hour) => (
            <View key={hour} style={[styles.hourRow, { top: hour * HOUR_HEIGHT }]}>
              <View style={styles.timeGutter}>
                <Text style={styles.hourLabel}>
                  {hour === 0
                    ? '12 AM'
                    : hour < 12
                    ? `${hour} AM`
                    : hour === 12
                    ? '12 PM'
                    : `${hour - 12} PM`}
                </Text>
              </View>
              <View style={styles.hourLine} />
            </View>
          ))}

          {/* Event blocks per day */}
          {weekDays.map((day, dayIdx) => {
            const dayEvents = events.filter((e) =>
              isSameDay(parseISO(e.start_time), day)
            );
            return dayEvents.map((event) => {
              const start = parseISO(event.start_time);
              const end = event.end_time
                ? parseISO(event.end_time)
                : new Date(start.getTime() + 60 * 60 * 1000);
              const topMinutes =
                start.getHours() * 60 + start.getMinutes();
              const duration = differenceInMinutes(end, start);
              const cat = event.category_id
                ? getCategoryById(event.category_id)
                : null;
              const color = cat?.color ?? Colors.dark.accent;

              return (
                <AnimatedPressable
                  key={event.id}
                  onPress={() => onPressEvent(event)}
                  style={[
                    styles.eventBlock,
                    {
                      top: (topMinutes / 60) * HOUR_HEIGHT,
                      height: Math.max(
                        20,
                        (duration / 60) * HOUR_HEIGHT - 2
                      ),
                      left: `${14.28 + dayIdx * 12.28}%`,
                      width: '11.5%',
                      backgroundColor: color + 'CC',
                      borderColor: color,
                    },
                  ]}
                >
                  <Text style={styles.eventBlockText} numberOfLines={2}>
                    {event.title}
                  </Text>
                </AnimatedPressable>
              );
            });
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.cardBorder,
  },
  timeGutter: {
    width: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayHeader: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
    borderRadius: 10,
  },
  dayHeaderToday: {
    backgroundColor: Colors.dark.accent + '25',
  },
  dayLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.dark.textMuted,
    textTransform: 'uppercase',
  },
  dayLabelToday: {
    color: Colors.dark.accent,
  },
  dayNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.dark.text,
    marginTop: 2,
  },
  dayNumberToday: {
    color: Colors.dark.accent,
  },
  scrollArea: {
    flex: 1,
  },
  gridContainer: {
    height: 24 * HOUR_HEIGHT,
    position: 'relative',
  },
  hourRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'flex-start',
    height: HOUR_HEIGHT,
  },
  hourLabel: {
    fontSize: 10,
    color: Colors.dark.textMuted,
    marginTop: -6,
  },
  hourLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.dark.cardBorder,
  },
  eventBlock: {
    position: 'absolute',
    borderRadius: 6,
    borderLeftWidth: 2,
    paddingHorizontal: 4,
    paddingVertical: 2,
    overflow: 'hidden',
  },
  eventBlockText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
  },
});
