import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { AnimatedPressable } from '../ui/AnimatedPressable';
import { CategoryPicker } from '../common/CategoryPicker';
import { Colors } from '../../constants/colors';
import { APP_CONFIG } from '../../constants/config';
import { useEventStore, EventInput } from '../../stores/eventStore';
import { useAuthStore } from '../../stores/authStore';
import { parseNaturalLanguage } from '../../lib/natural-language';
import { format, setHours, setMinutes } from '../../lib/date-utils';
import { Category, DEFAULT_CATEGORIES } from '../../constants/categories';

interface QuickAddProps {
  visible: boolean;
  onClose: () => void;
  initialDate?: Date;
}

const QUICK_TIMES = [
  { label: '9 AM', hour: 9, min: 0 },
  { label: '12 PM', hour: 12, min: 0 },
  { label: '2 PM', hour: 14, min: 0 },
  { label: '5 PM', hour: 17, min: 0 },
  { label: '7 PM', hour: 19, min: 0 },
];

export function QuickAdd({ visible, onClose, initialDate }: QuickAddProps) {
  const [title, setTitle] = useState('');
  const [nlInput, setNlInput] = useState('');
  const [selectedDate, setSelectedDate] = useState(initialDate ?? new Date());
  const [selectedHour, setSelectedHour] = useState(9);
  const [selectedMinute, setSelectedMinute] = useState(0);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [allDay, setAllDay] = useState(false);
  const [reminderMinutes, setReminderMinutes] = useState(30);

  const titleRef = useRef<TextInput>(null);
  const createEvent = useEventStore((s) => s.createEvent);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (visible) {
      setSelectedDate(initialDate ?? new Date());
      setTitle('');
      setNlInput('');
      setCategoryId(null);
      setLocation('');
      setNotes('');
      setAllDay(false);
      setSelectedHour(9);
      setSelectedMinute(0);
      setReminderMinutes(30);
      setTimeout(() => titleRef.current?.focus(), 300);
    }
  }, [visible, initialDate]);

  const handleNaturalLanguage = (text: string) => {
    setNlInput(text);
    const parsed = parseNaturalLanguage(text);
    if (parsed) {
      setTitle(parsed.title);
      setSelectedDate(parsed.startTime);
      setSelectedHour(parsed.startTime.getHours());
      setSelectedMinute(parsed.startTime.getMinutes());
      if (parsed.category) {
        setCategoryId(parsed.category.id);
      }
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

    // Find the Supabase category id if a local category was selected
    const supabaseCategoryId = categoryId ?? undefined;

    const eventInput: EventInput = {
      title: finalTitle,
      start_time: startTime.toISOString(),
      end_time: endTime.toISOString(),
      all_day: allDay,
      category_id: supabaseCategoryId,
      created_by: user?.id,
      location: location || undefined,
      description: notes || undefined,
      reminder_minutes: [reminderMinutes],
    };

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await createEvent(eventInput);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.handleBar} />

        {/* Header */}
        <View style={styles.header}>
          <AnimatedPressable onPress={onClose} haptic={false}>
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

          {/* Date display */}
          <Text style={styles.dateLabel}>
            {format(selectedDate, 'EEEE, MMMM d, yyyy')}
          </Text>

          {/* Quick time picker */}
          <View style={styles.timePicker}>
            <Text style={styles.sectionLabel}>Time</Text>
            <View style={styles.timeRow}>
              {QUICK_TIMES.map((t) => {
                const isSelected =
                  selectedHour === t.hour && selectedMinute === t.min;
                return (
                  <AnimatedPressable
                    key={t.label}
                    style={[
                      styles.timeChip,
                      isSelected ? styles.timeChipSelected : undefined,
                    ]}
                    onPress={() => {
                      setSelectedHour(t.hour);
                      setSelectedMinute(t.min);
                      setAllDay(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.timeChipText,
                        isSelected ? styles.timeChipTextSelected : undefined,
                      ]}
                    >
                      {t.label}
                    </Text>
                  </AnimatedPressable>
                );
              })}
              <AnimatedPressable
                style={[
                  styles.timeChip,
                  allDay ? styles.timeChipSelected : undefined,
                ]}
                onPress={() => setAllDay(!allDay)}
              >
                <Text
                  style={[
                    styles.timeChipText,
                    allDay ? styles.timeChipTextSelected : undefined,
                  ]}
                >
                  All Day
                </Text>
              </AnimatedPressable>
            </View>
          </View>

          {/* Category picker */}
          <CategoryPicker
            selectedId={categoryId}
            onSelect={(cat: Category) =>
              setCategoryId(cat.id === categoryId ? null : cat.id)
            }
          />

          {/* Optional fields */}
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

          {/* Reminder */}
          <View style={styles.reminderRow}>
            <Text style={styles.sectionLabel}>Reminder</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}
            >
              {APP_CONFIG.reminderOptions.map((opt) => (
                <AnimatedPressable
                  key={opt.value}
                  style={[
                    styles.timeChip,
                    reminderMinutes === opt.value ? styles.timeChipSelected : undefined,
                  ]}
                  onPress={() => setReminderMinutes(opt.value)}
                >
                  <Text
                    style={[
                      styles.timeChipText,
                      reminderMinutes === opt.value
                        ? styles.timeChipTextSelected
                        : undefined,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </AnimatedPressable>
              ))}
            </ScrollView>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  handleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.dark.textMuted,
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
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
  timeChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.dark.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  timeChipSelected: {
    backgroundColor: Colors.dark.accent,
    borderColor: Colors.dark.accent,
  },
  timeChipText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.dark.textSecondary,
  },
  timeChipTextSelected: {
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
  reminderRow: {
    marginTop: 16,
  },
});
