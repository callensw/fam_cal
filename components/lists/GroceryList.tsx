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
import { GlassCard } from '../ui/GlassCard';
import { Colors } from '../../constants/colors';
import { useListStore, GroceryItem } from '../../stores/listStore';
import { useAuthStore } from '../../stores/authStore';

export function GroceryList() {
  const [newItem, setNewItem] = useState('');
  const {
    groceryItems,
    fetchGroceryItems,
    addGroceryItem,
    toggleGroceryItem,
    deleteGroceryItem,
    clearCompletedGrocery,
    loadingGrocery,
  } = useListStore();
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    fetchGroceryItems();
  }, []);

  const handleAdd = async () => {
    const name = newItem.trim();
    if (!name || !user) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await addGroceryItem(name, user.id);
    setNewItem('');
  };

  const handleToggle = async (item: GroceryItem) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await toggleGroceryItem(item.id, !item.checked);
  };

  const unchecked = groceryItems.filter((i) => !i.checked);
  const checked = groceryItems.filter((i) => i.checked);

  const renderItem = ({ item }: { item: GroceryItem }) => (
    <AnimatedPressable
      style={styles.itemRow}
      onPress={() => handleToggle(item)}
      onLongPress={() => deleteGroceryItem(item.id)}
    >
      <View
        style={[
          styles.checkbox,
          item.checked && styles.checkboxChecked,
        ]}
      >
        {item.checked && <Text style={styles.checkmark}>{'\u2713'}</Text>}
      </View>
      <Text
        style={[
          styles.itemText,
          item.checked && styles.itemTextChecked,
        ]}
      >
        {item.name}
      </Text>
    </AnimatedPressable>
  );

  return (
    <View style={styles.container}>
      {/* Add input */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Add item..."
          placeholderTextColor={Colors.dark.textMuted}
          value={newItem}
          onChangeText={setNewItem}
          onSubmitEditing={handleAdd}
          returnKeyType="done"
        />
        <AnimatedPressable style={styles.addButton} onPress={handleAdd}>
          <Text style={styles.addButtonText}>+</Text>
        </AnimatedPressable>
      </View>

      {/* Items */}
      <FlatList
        data={[...unchecked, ...checked]}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No items yet</Text>
          </View>
        }
      />

      {/* Clear completed */}
      {checked.length > 0 && (
        <AnimatedPressable
          style={styles.clearButton}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            clearCompletedGrocery();
          }}
        >
          <Text style={styles.clearText}>
            Clear {checked.length} completed
          </Text>
        </AnimatedPressable>
      )}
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
    alignItems: 'center',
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
  itemText: {
    fontSize: 15,
    color: Colors.dark.text,
    flex: 1,
  },
  itemTextChecked: {
    textDecorationLine: 'line-through',
    color: Colors.dark.textMuted,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    color: Colors.dark.textMuted,
    fontSize: 14,
  },
  clearButton: {
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: Colors.dark.surfaceElevated,
    marginTop: 8,
  },
  clearText: {
    fontSize: 14,
    color: Colors.dark.danger,
    fontWeight: '600',
  },
});
