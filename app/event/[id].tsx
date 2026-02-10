import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  ScrollView,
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
import { useEventStore } from '../../stores/eventStore';
import { formatTime, formatDate, parseISO } from '../../lib/date-utils';
import { getCategoryById, Category } from '../../constants/categories';

export default function EventDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const events = useEventStore((s) => s.events);
  const updateEvent = useEventStore((s) => s.updateEvent);
  const deleteEvent = useEventStore((s) => s.deleteEvent);

  const event = events.find((e) => e.id === id);

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);

  useEffect(() => {
    if (event) {
      setTitle(event.title);
      setLocation(event.location ?? '');
      setNotes(event.description ?? '');
      setCategoryId(event.category_id);
    }
  }, [event]);

  if (!event) {
    return (
      <GradientBackground>
        <View style={styles.centered}>
          <Text style={styles.notFound}>Event not found</Text>
          <AnimatedPressable onPress={() => router.back()}>
            <Text style={styles.backLink}>Go back</Text>
          </AnimatedPressable>
        </View>
      </GradientBackground>
    );
  }

  const category = event.category_id
    ? getCategoryById(event.category_id)
    : null;

  const handleSave = async () => {
    await updateEvent(event.id, {
      title: title.trim() || event.title,
      location: location || undefined,
      description: notes || undefined,
      category_id: categoryId,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setEditing(false);
  };

  const handleDelete = () => {
    Alert.alert('Delete event', `Remove "${event.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          Haptics.notificationAsync(
            Haptics.NotificationFeedbackType.Warning
          );
          await deleteEvent(event.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <GradientBackground>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <AnimatedPressable onPress={() => router.back()} haptic={false}>
            <Text style={styles.cancelText}>
              {editing ? 'Cancel' : 'Close'}
            </Text>
          </AnimatedPressable>
          <Text style={styles.headerTitle}>Event</Text>
          {editing ? (
            <AnimatedPressable onPress={handleSave}>
              <Text style={styles.addText}>Save</Text>
            </AnimatedPressable>
          ) : (
            <AnimatedPressable onPress={() => setEditing(true)}>
              <Text style={styles.addText}>Edit</Text>
            </AnimatedPressable>
          )}
        </View>

        <ScrollView
          style={styles.body}
          showsVerticalScrollIndicator={false}
        >
          {/* Category badge */}
          {category && (
            <View
              style={[
                styles.categoryBadge,
                { backgroundColor: category.color + '30' },
              ]}
            >
              <Text style={[styles.categoryText, { color: category.color }]}>
                {category.name}
              </Text>
            </View>
          )}

          {/* Title */}
          {editing ? (
            <TextInput
              style={styles.titleInput}
              value={title}
              onChangeText={setTitle}
              autoFocus
            />
          ) : (
            <Text style={styles.title}>{event.title}</Text>
          )}

          {/* Time */}
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>When</Text>
            <Text style={styles.infoValue}>
              {formatDate(event.start_time)}
              {!event.all_day &&
                `  ${formatTime(event.start_time)}${
                  event.end_time
                    ? ` \u2013 ${formatTime(event.end_time)}`
                    : ''
                }`}
              {event.all_day && '  (All day)'}
            </Text>
          </View>

          {/* Location */}
          {editing ? (
            <TextInput
              style={styles.optionalInput}
              placeholder="Location"
              placeholderTextColor={Colors.dark.textMuted}
              value={location}
              onChangeText={setLocation}
            />
          ) : event.location ? (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Where</Text>
              <Text style={styles.infoValue}>{event.location}</Text>
            </View>
          ) : null}

          {/* Notes */}
          {editing ? (
            <TextInput
              style={[styles.optionalInput, { minHeight: 80 }]}
              placeholder="Notes"
              placeholderTextColor={Colors.dark.textMuted}
              value={notes}
              onChangeText={setNotes}
              multiline
            />
          ) : event.description ? (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Notes</Text>
              <Text style={styles.infoValue}>{event.description}</Text>
            </View>
          ) : null}

          {/* Category editor */}
          {editing && (
            <CategoryPicker
              selectedId={categoryId}
              onSelect={(cat: Category) =>
                setCategoryId(cat.id === categoryId ? null : cat.id)
              }
            />
          )}

          {/* Recurring info */}
          {event.is_recurring && event.recurrence_rule && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Repeats</Text>
              <Text style={styles.infoValue}>
                {(event.recurrence_rule as any).frequency ?? 'Custom'}
              </Text>
            </View>
          )}

          {/* Delete button */}
          <AnimatedPressable
            style={styles.deleteButton}
            onPress={handleDelete}
          >
            <Text style={styles.deleteText}>Delete Event</Text>
          </AnimatedPressable>

          <View style={{ height: 60 }} />
        </ScrollView>
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notFound: {
    fontSize: 18,
    color: Colors.dark.textSecondary,
  },
  backLink: {
    fontSize: 16,
    color: Colors.dark.accent,
    marginTop: 12,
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
    paddingTop: 20,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 12,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '600',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: Colors.dark.text,
    marginBottom: 20,
  },
  titleInput: {
    fontSize: 26,
    fontWeight: '700',
    color: Colors.dark.text,
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.cardBorder,
    paddingBottom: 8,
  },
  infoRow: {
    marginBottom: 16,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.dark.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 15,
    color: Colors.dark.text,
    lineHeight: 22,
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
    marginBottom: 12,
  },
  deleteButton: {
    marginTop: 32,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: Colors.dark.danger + '15',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.dark.danger + '30',
  },
  deleteText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.dark.danger,
  },
});
