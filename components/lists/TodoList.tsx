import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  FlatList,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { AnimatedPressable } from '../ui/AnimatedPressable';
import { Colors } from '../../constants/colors';
import { useListStore, TodoItem } from '../../stores/listStore';
import { useAuthStore } from '../../stores/authStore';
import { format, parseISO } from '../../lib/date-utils';

export function TodoList() {
  const [newTitle, setNewTitle] = useState('');
  const {
    todos,
    fetchTodos,
    addTodo,
    toggleTodo,
    deleteTodo,
  } = useListStore();
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    fetchTodos();
  }, []);

  const handleAdd = async () => {
    const title = newTitle.trim();
    if (!title || !user) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await addTodo(title, user.id);
    setNewTitle('');
  };

  const handleToggle = async (todo: TodoItem) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await toggleTodo(todo.id, !todo.completed);
  };

  const pending = todos.filter((t) => !t.completed);
  const completed = todos.filter((t) => t.completed);

  const renderItem = ({ item }: { item: TodoItem }) => (
    <AnimatedPressable
      style={styles.itemRow}
      onPress={() => handleToggle(item)}
      onLongPress={() => deleteTodo(item.id)}
    >
      <View
        style={[
          styles.checkbox,
          item.completed && styles.checkboxChecked,
        ]}
      >
        {item.completed && <Text style={styles.checkmark}>{'\u2713'}</Text>}
      </View>
      <View style={styles.itemContent}>
        <Text
          style={[
            styles.itemText,
            item.completed && styles.itemTextCompleted,
          ]}
          numberOfLines={2}
        >
          {item.title}
        </Text>
        {item.due_date && (
          <Text style={styles.dueDate}>
            Due: {format(parseISO(item.due_date), 'MMM d')}
          </Text>
        )}
      </View>
    </AnimatedPressable>
  );

  return (
    <View style={styles.container}>
      {/* Add input */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Add task..."
          placeholderTextColor={Colors.dark.textMuted}
          value={newTitle}
          onChangeText={setNewTitle}
          onSubmitEditing={handleAdd}
          returnKeyType="done"
        />
        <AnimatedPressable style={styles.addButton} onPress={handleAdd}>
          <Text style={styles.addButtonText}>+</Text>
        </AnimatedPressable>
      </View>

      {/* Items */}
      <FlatList
        data={[...pending, ...completed]}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No tasks yet</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.dark.surfaceElevated,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: Colors.dark.text,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.dark.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    fontSize: 24,
    color: '#fff',
    fontWeight: '300',
  },
  listContent: {
    paddingBottom: 20,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    paddingHorizontal: 4,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.cardBorder,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.dark.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: Colors.dark.success,
    borderColor: Colors.dark.success,
  },
  checkmark: {
    fontSize: 13,
    color: '#fff',
    fontWeight: '700',
  },
  itemContent: {
    flex: 1,
  },
  itemText: {
    fontSize: 15,
    color: Colors.dark.text,
  },
  itemTextCompleted: {
    textDecorationLine: 'line-through',
    color: Colors.dark.textMuted,
  },
  dueDate: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    marginTop: 4,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    color: Colors.dark.textMuted,
    fontSize: 14,
  },
});
