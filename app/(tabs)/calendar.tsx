import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GradientBackground } from '../../components/ui/GradientBackground';
import { AnimatedPressable } from '../../components/ui/AnimatedPressable';
import { FloatingAddButton } from '../../components/common/FloatingAddButton';
import { MonthView } from '../../components/calendar/MonthView';
import { WeekView } from '../../components/calendar/WeekView';
import { DayView } from '../../components/calendar/DayView';
import { QuickAdd } from '../../components/calendar/QuickAdd';
import { Colors } from '../../constants/colors';
import { useEventStore, CalendarEvent } from '../../stores/eventStore';
import {
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
  formatMonthHeader,
  format,
  isToday,
} from '../../lib/date-utils';

type ViewMode = 'month' | 'week' | 'day';

export default function CalendarScreen() {
  const router = useRouter();
  const { events, fetchAllEvents } = useEventStore();

  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [quickAddVisible, setQuickAddVisible] = useState(false);
  const [quickAddDate, setQuickAddDate] = useState<Date>(new Date());

  useEffect(() => {
    fetchAllEvents();
  }, []);

  const handlePrevious = useCallback(() => {
    if (viewMode === 'month') {
      setCurrentDate((d) => subMonths(d, 1));
    } else {
      setCurrentDate((d) => subWeeks(d, 1));
    }
  }, [viewMode]);

  const handleNext = useCallback(() => {
    if (viewMode === 'month') {
      setCurrentDate((d) => addMonths(d, 1));
    } else {
      setCurrentDate((d) => addWeeks(d, 1));
    }
  }, [viewMode]);

  const handleSelectDate = useCallback(
    (date: Date) => {
      setSelectedDate(date);
      if (viewMode === 'month') {
        setViewMode('day');
      }
    },
    [viewMode]
  );

  const handleLongPressDate = useCallback((date: Date) => {
    setQuickAddDate(date);
    setQuickAddVisible(true);
  }, []);

  const handlePressEvent = useCallback(
    (event: CalendarEvent) => {
      router.push(`/event/${event.id}`);
    },
    [router]
  );

  const handleToday = useCallback(() => {
    const now = new Date();
    setCurrentDate(now);
    setSelectedDate(now);
  }, []);

  const headerText = useMemo(() => {
    if (viewMode === 'month') return formatMonthHeader(currentDate);
    if (viewMode === 'week') {
      return `Week of ${format(currentDate, 'MMM d')}`;
    }
    return format(selectedDate, 'MMMM d, yyyy');
  }, [viewMode, currentDate, selectedDate]);

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Navigation header */}
        <View style={styles.header}>
          <View style={styles.navRow}>
            <AnimatedPressable onPress={handlePrevious}>
              <Text style={styles.navArrow}>{'\u2039'}</Text>
            </AnimatedPressable>
            <AnimatedPressable onPress={handleToday}>
              <Text style={styles.headerTitle}>{headerText}</Text>
            </AnimatedPressable>
            <AnimatedPressable onPress={handleNext}>
              <Text style={styles.navArrow}>{'\u203A'}</Text>
            </AnimatedPressable>
          </View>

          {/* View mode toggle */}
          <View style={styles.viewToggle}>
            {(['month', 'week', 'day'] as ViewMode[]).map((mode) => (
              <AnimatedPressable
                key={mode}
                style={[
                  styles.toggleButton,
                  viewMode === mode ? styles.toggleButtonActive : undefined,
                ]}
                onPress={() => setViewMode(mode)}
              >
                <Text
                  style={[
                    styles.toggleText,
                    viewMode === mode ? styles.toggleTextActive : undefined,
                  ]}
                >
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </Text>
              </AnimatedPressable>
            ))}
          </View>
        </View>

        {/* Calendar body */}
        <View style={styles.body}>
          {viewMode === 'month' && (
            <MonthView
              currentMonth={currentDate}
              selectedDate={selectedDate}
              events={events}
              onSelectDate={handleSelectDate}
              onLongPressDate={handleLongPressDate}
            />
          )}
          {viewMode === 'week' && (
            <WeekView
              currentDate={currentDate}
              events={events}
              onSelectDate={handleSelectDate}
              onPressEvent={handlePressEvent}
              onLongPressDate={handleLongPressDate}
            />
          )}
          {viewMode === 'day' && (
            <DayView
              date={selectedDate}
              events={events}
              onPressEvent={handlePressEvent}
            />
          )}
        </View>

        {/* Today indicator */}
        {!isToday(selectedDate) && (
          <AnimatedPressable style={styles.todayButton} onPress={handleToday}>
            <Text style={styles.todayButtonText}>Today</Text>
          </AnimatedPressable>
        )}

        <FloatingAddButton
          onPress={() => {
            setQuickAddDate(selectedDate);
            setQuickAddVisible(true);
          }}
        />
        <QuickAdd
          visible={quickAddVisible}
          onClose={() => setQuickAddVisible(false)}
          initialDate={quickAddDate}
        />
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  navArrow: {
    fontSize: 32,
    color: Colors.dark.textSecondary,
    paddingHorizontal: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.dark.text,
  },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: Colors.dark.surfaceElevated,
    borderRadius: 10,
    padding: 3,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: 'center',
  },
  toggleButtonActive: {
    backgroundColor: Colors.dark.accent,
  },
  toggleText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.dark.textMuted,
  },
  toggleTextActive: {
    color: '#fff',
  },
  body: {
    flex: 1,
  },
  todayButton: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    backgroundColor: Colors.dark.surfaceElevated,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.dark.accent + '40',
  },
  todayButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.dark.accent,
  },
});
