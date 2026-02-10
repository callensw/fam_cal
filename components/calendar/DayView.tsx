import React, { useMemo, useRef } from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { Colors } from '../../constants/colors';
import {
  formatDayHeader,
  formatTime,
  parseISO,
  getDayHours,
  isSameDay,
  differenceInMinutes,
} from '../../lib/date-utils';
import { CalendarEvent } from '../../stores/eventStore';
import { EventCard } from './EventCard';

const HOUR_HEIGHT = 64;

interface DayViewProps {
  date: Date;
  events: CalendarEvent[];
  onPressEvent: (event: CalendarEvent) => void;
}

export function DayView({ date, events, onPressEvent }: DayViewProps) {
  const dayEvents = useMemo(
    () => events.filter((e) => isSameDay(parseISO(e.start_time), date)),
    [events, date]
  );

  const allDayEvents = dayEvents.filter((e) => e.all_day);
  const timedEvents = dayEvents.filter((e) => !e.all_day);
  const hours = getDayHours();

  return (
    <View style={styles.container}>
      <Text style={styles.header}>{formatDayHeader(date)}</Text>

      {/* All-day events */}
      {allDayEvents.length > 0 && (
        <View style={styles.allDaySection}>
          <Text style={styles.sectionLabel}>All Day</Text>
          {allDayEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onPress={onPressEvent}
              compact
            />
          ))}
        </View>
      )}

      {/* Timeline */}
      <ScrollView
        style={styles.timeline}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ height: 24 * HOUR_HEIGHT + 40 }}
      >
        {/* Hour grid lines */}
        {hours.map((hour) => (
          <View
            key={hour}
            style={[styles.hourRow, { top: hour * HOUR_HEIGHT }]}
          >
            <Text style={styles.hourLabel}>
              {hour === 0
                ? '12 AM'
                : hour < 12
                ? `${hour} AM`
                : hour === 12
                ? '12 PM'
                : `${hour - 12} PM`}
            </Text>
            <View style={styles.hourLine} />
          </View>
        ))}

        {/* Event blocks */}
        {timedEvents.map((event) => {
          const start = parseISO(event.start_time);
          const end = event.end_time
            ? parseISO(event.end_time)
            : new Date(start.getTime() + 60 * 60 * 1000);
          const topMinutes = start.getHours() * 60 + start.getMinutes();
          const duration = Math.max(30, differenceInMinutes(end, start));

          return (
            <View
              key={event.id}
              style={[
                styles.eventBlockWrapper,
                {
                  top: (topMinutes / 60) * HOUR_HEIGHT,
                  height: (duration / 60) * HOUR_HEIGHT,
                },
              ]}
            >
              <EventCard event={event} onPress={onPressEvent} />
            </View>
          );
        })}
      </ScrollView>

      {/* Empty state */}
      {dayEvents.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No events today</Text>
          <Text style={styles.emptyHint}>
            Long-press a day to add one
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.dark.text,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  allDaySection: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.dark.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  timeline: {
    flex: 1,
    paddingLeft: 0,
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
    width: 52,
    fontSize: 11,
    color: Colors.dark.textMuted,
    textAlign: 'right',
    paddingRight: 8,
    marginTop: -7,
  },
  hourLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.dark.cardBorder,
  },
  eventBlockWrapper: {
    position: 'absolute',
    left: 56,
    right: 12,
  },
  empty: {
    position: 'absolute',
    top: '40%',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
    fontWeight: '500',
  },
  emptyHint: {
    fontSize: 13,
    color: Colors.dark.textMuted,
    marginTop: 6,
  },
});
