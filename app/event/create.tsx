import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Switch,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { AnimatedPressable } from '../../components/ui/AnimatedPressable';
import { CategoryPicker } from '../../components/common/CategoryPicker';
import { GradientBackground } from '../../components/ui/GradientBackground';
import { Colors } from '../../constants/colors';
import { APP_CONFIG } from '../../constants/config';
import { useEventStore, EventInput } from '../../stores/eventStore';
import { useAuthStore } from '../../stores/authStore';
import { parseNaturalLanguage } from '../../lib/natural-language';
import { format, setHours, setMinutes, parseISO } from '../../lib/date-utils';
import { Category } from '../../constants/categories';

const QUICK_TIMES = [
  { label: '9 AM', hour: 9, min: 0 },
  { label: '12 PM', hour: 12, min: 0 },
  { label: '2 PM', hour: 14, min: 0 },
  { label: '5 PM', hour: 17, min: 0 },
  { label: '7 PM', hour: 19, min: 0 },
];

export default function CreateEventScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ date?: string }>();
  const initialDate = params.date ? parseISO(params.date) : new Date();

  const [title, setTitle] = useState('');
  const [nlInput, setNlInput] = useState('');
  const [selectedDate] = useState(initialDate);
  const [selectedHour, setSelectedHour] = useState(9);
  const [selectedMinute, setSelectedMinute] = useState(0);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [allDay, setAllDay] = useState(false);
  const [reminderMinutes, setReminderMinutes] = useState(30);
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceRule, setRecurrenceRule] = useState<string | null>(null);

  const titleRef = useRef<TextInput>(null);
  const createEvent = useEventStore((s) => s.createEvent);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    setTimeout(() => titleRef.current?.focus(), 400);
  }, []);

  const handleNaturalLanguage = (text: string) => {
    setNlInput(text);
    const parsed = parseNaturalLanguage(text);
    if (parsed) {
      setTitle(parsed.title);
      setSelectedHour(parsed.startTime.getHours());
      setSelectedMinute(parsed.startTime.getMinutes());
      if (parsed.category) setCategoryId(parsed.category.id);
    }
  };

  const handleSubmit = async () => {
    const finalTitle = title.trim() || nlInput.trim();
    if (!finalTitle) {
      Alert.alert('Title required', 'Please enter an event title.');
      return;
    }

    const startTime = setMinutes(
      setHours(selectedDate, selectedHour),
      selectedMinute
    );
    const endTime = setMinutes(
      setHours(selectedDate, selectedHour + 1),
      selectedMinute
    );

    const eventInput: EventInput = {
      title: finalTitle,
      start_time: startTime.toISOString(),
      end_time: endTime.toISOString(),
      all_day: allDay,
      category_id: categoryId ?? undefined,
      created_by: user?.id,
      location: location || undefined,
      description: notes || undefined,
      reminder_minutes: [reminderMinutes],
      is_recurring: isRecurring,
      recurrence_rule: recurrenceRule
        ? { frequency: recurrenceRule }
        : undefined,
    };

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await createEvent(eventInput);
    router.back();
  };

  return (
    <GradientBackground>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <AnimatedPressable onPress={() => router.back()} haptic={false}>
            <Text style={styles.cancelText}>Cancel</Text>
          </AnimatedPressable>
          <Text style={styles.headerTitle}>New Event</Text>
          <AnimatedPressable onPress={handleSubmit}>
            <Text style={styles.addText}>Add</Text>
          </AnimatedPressable>
        </View>

        <ScrollView
          style={styles.body}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Natural language bar */}
          <View style={styles.nlBar}>
            <TextInput
              style={styles.nlInput}
              placeholder='Try: "Pediatrician Tuesday 2pm"'
              placeholderTextColor={Colors.dark.textMuted}
              value={nlInput}
              onChangeText={handleNaturalLanguage}
              autoCapitalize="none"
            />
          </View>

          {/* Title */}
          <TextInput
            ref={titleRef}
            style={styles.titleInput}
            placeholder="Event title"
            placeholderTextColor={Colors.dark.textMuted}
            value={title}
            onChangeText={setTitle}
          />

          {/* Date */}
          <Text style={styles.dateLabel}>
            {format(selectedDate, 'EEEE, MMMM d, yyyy')}
          </Text>

          {/* Time */}
          <View style={styles.timePicker}>
            <Text style={styles.sectionLabel}>Time</Text>
            <View style={styles.timeRow}>
              {QUICK_TIMES.map((t) => {
                const isSelected =
                  selectedHour === t.hour &&
                  selectedMinute === t.min &&
                  !allDay;
                return (
                  <AnimatedPressable
                    key={t.label}
                    style={[
                      styles.chip,
                      isSelected ? styles.chipSelected : undefined,
                    ]}
                    onPress={() => {
                      setSelectedHour(t.hour);
                      setSelectedMinute(t.min);
                      setAllDay(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        isSelected ? styles.chipTextSelected : undefined,
                      ]}
                    >
                      {t.label}
                    </Text>
                  </AnimatedPressable>
                );
              })}
              <AnimatedPressable
                style={[styles.chip, allDay ? styles.chipSelected : undefined]}
                onPress={() => setAllDay(!allDay)}
              >
                <Text
                  style={[
                    styles.chipText,
                    allDay ? styles.chipTextSelected : undefined,
                  ]}
                >
                  All Day
                </Text>
              </AnimatedPressable>
            </View>
          </View>

          {/* Category */}
          <CategoryPicker
            selectedId={categoryId}
            onSelect={(cat: Category) =>
              setCategoryId(cat.id === categoryId ? null : cat.id)
            }
          />

          {/* Location & Notes */}
          <TextInput
            style={styles.optionalInput}
            placeholder="Location (optional)"
            placeholderTextColor={Colors.dark.textMuted}
            value={location}
            onChangeText={setLocation}
          />
          <TextInput
            style={[styles.optionalInput, { minHeight: 60 }]}
            placeholder="Notes (optional)"
            placeholderTextColor={Colors.dark.textMuted}
            value={notes}
            onChangeText={setNotes}
            multiline
          />

          {/* Recurring */}
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Recurring</Text>
            <Switch
              value={isRecurring}
              onValueChange={setIsRecurring}
              trackColor={{
                false: Colors.dark.surfaceElevated,
                true: Colors.dark.accent,
              }}
              thumbColor="#fff"
            />
          </View>

          {isRecurring && (
            <View style={styles.timeRow}>
              {APP_CONFIG.recurrenceOptions
                .filter((o) => o.value !== null)
                .map((opt) => (
                  <AnimatedPressable
                    key={opt.value}
                    style={[
                      styles.chip,
                      recurrenceRule === opt.value ? styles.chipSelected : undefined,
                    ]}
                    onPress={() => setRecurrenceRule(opt.value)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        recurrenceRule === opt.value
                          ? styles.chipTextSelected
                          : undefined,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </AnimatedPressable>
                ))}
            </View>
          )}

          {/* Reminder */}
          <View style={styles.timePicker}>
            <Text style={styles.sectionLabel}>Reminder</Text>
            <View style={styles.timeRow}>
              {APP_CONFIG.reminderOptions.map((opt) => (
                <AnimatedPressable
                  key={opt.value}
                  style={[
                    styles.chip,
                    reminderMinutes === opt.value ? styles.chipSelected : undefined,
                  ]}
                  onPress={() => setReminderMinutes(opt.value)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      reminderMinutes === opt.value
                        ? styles.chipTextSelected
                        : undefined,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </AnimatedPressable>
              ))}
            </View>
          </View>

          <View style={{ height: 60 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.cardBorder,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: Colors.dark.text,
  },
  cancelText: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
  },
  addText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.dark.accent,
  },
  body: {
    flex: 1,
    paddingHorizontal: 20,
  },
  nlBar: {
    marginTop: 16,
    marginBottom: 12,
  },
  nlInput: {
    backgroundColor: Colors.dark.surfaceElevated,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: Colors.dark.text,
    borderWidth: 1,
    borderColor: Colors.dark.accent + '40',
  },
  titleInput: {
    fontSize: 22,
    fontWeight: '600',
    color: Colors.dark.text,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.cardBorder,
  },
  dateLabel: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    marginTop: 12,
    marginBottom: 8,
  },
  timePicker: {
    marginVertical: 8,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.dark.textSecondary,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  timeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.dark.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  chipSelected: {
    backgroundColor: Colors.dark.accent,
    borderColor: Colors.dark.accent,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.dark.textSecondary,
  },
  chipTextSelected: {
    color: '#fff',
  },
  optionalInput: {
    backgroundColor: Colors.dark.surfaceElevated,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: Colors.dark.text,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    marginTop: 12,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingVertical: 8,
  },
  switchLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.dark.text,
  },
});
