import React, { useEffect, useMemo, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { GradientBackground } from '../../components/ui/GradientBackground';
import { GlassCard } from '../../components/ui/GlassCard';
import { AnimatedPressable } from '../../components/ui/AnimatedPressable';
import { TimeGreeting } from '../../components/common/TimeGreeting';
import { FloatingAddButton } from '../../components/common/FloatingAddButton';
import { EventCard } from '../../components/calendar/EventCard';
import { QuickAdd } from '../../components/calendar/QuickAdd';
import { CategoryIcon } from '../../components/common/CategoryIcon';
import { Colors } from '../../constants/colors';
import { useAuthStore } from '../../stores/authStore';
import { useEventStore, CalendarEvent } from '../../stores/eventStore';
import { useListStore } from '../../stores/listStore';
import {
  isToday,
  parseISO,
  isSameDay,
  addDays,
  format,
} from '../../lib/date-utils';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { events, fetchAllEvents, loading: eventsLoading } = useEventStore();
  const { todos, fetchTodos } = useListStore();
  const [quickAddVisible, setQuickAddVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchAllEvents();
    fetchTodos();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchAllEvents(), fetchTodos()]);
    setRefreshing(false);
  };

  const todayEvents = useMemo(
    () =>
      events.filter((e) => isSameDay(parseISO(e.start_time), new Date())),
    [events]
  );

  const upcomingEvents = useMemo(() => {
    const tomorrow = addDays(new Date(), 1);
    const weekEnd = addDays(new Date(), 7);
    return events.filter((e) => {
      const d = parseISO(e.start_time);
      return d >= tomorrow && d <= weekEnd;
    });
  }, [events]);

  const pendingTodos = useMemo(
    () => todos.filter((t) => !t.completed).slice(0, 5),
    [todos]
  );

  const handleEventPress = (event: CalendarEvent) => {
    router.push(`/event/${event.id}`);
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.dark.accent}
            />
          }
          contentContainerStyle={styles.scrollContent}
        >
          {/* Greeting */}
          <TimeGreeting userName={user?.name ?? 'Friend'} />

          {/* Today's events */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Today</Text>
            {todayEvents.length === 0 ? (
              <GlassCard style={styles.emptyCard}>
                <Text style={styles.emptyText}>
                  Nothing scheduled today
                </Text>
                <Text style={styles.emptyHint}>
                  Tap + to add something
                </Text>
              </GlassCard>
            ) : (
              todayEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onPress={handleEventPress}
                />
              ))
            )}
          </View>

          {/* Upcoming this week */}
          {upcomingEvents.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>This Week</Text>
              {upcomingEvents.slice(0, 8).map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onPress={handleEventPress}
                  compact
                />
              ))}
            </View>
          )}

          {/* Pending todos */}
          {pendingTodos.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Open Tasks</Text>
                <AnimatedPressable
                  onPress={() => router.push('/(tabs)/lists')}
                >
                  <Text style={styles.seeAll}>See all</Text>
                </AnimatedPressable>
              </View>
              <GlassCard>
                {pendingTodos.map((todo) => (
                  <View key={todo.id} style={styles.todoRow}>
                    <View style={styles.todoBullet} />
                    <Text style={styles.todoText} numberOfLines={1}>
                      {todo.title}
                    </Text>
                    {todo.due_date && (
                      <Text style={styles.todoDue}>
                        {format(parseISO(todo.due_date), 'MMM d')}
                      </Text>
                    )}
                  </View>
                ))}
              </GlassCard>
            </View>
          )}

          <View style={{ height: 100 }} />
        </ScrollView>

        <FloatingAddButton onPress={() => setQuickAddVisible(true)} />
        <QuickAdd
          visible={quickAddVisible}
          onClose={() => setQuickAddVisible(false)}
        />
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.dark.text,
    marginBottom: 12,
  },
  seeAll: {
    fontSize: 14,
    color: Colors.dark.accent,
    fontWeight: '600',
    marginBottom: 12,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  emptyText: {
    fontSize: 15,
    color: Colors.dark.textSecondary,
    fontWeight: '500',
  },
  emptyHint: {
    fontSize: 13,
    color: Colors.dark.textMuted,
    marginTop: 6,
  },
  todoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 10,
  },
  todoBullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.dark.accent,
  },
  todoText: {
    flex: 1,
    fontSize: 14,
    color: Colors.dark.text,
  },
  todoDue: {
    fontSize: 12,
    color: Colors.dark.textMuted,
  },
});
