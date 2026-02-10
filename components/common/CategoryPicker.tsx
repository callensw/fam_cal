import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
} from 'react-native';
import { AnimatedPressable } from '../ui/AnimatedPressable';
import { DEFAULT_CATEGORIES, Category } from '../../constants/categories';
import { Colors } from '../../constants/colors';
import { CategoryIcon } from './CategoryIcon';

interface CategoryPickerProps {
  selectedId: string | null;
  onSelect: (category: Category) => void;
}

export function CategoryPicker({ selectedId, onSelect }: CategoryPickerProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Category</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {DEFAULT_CATEGORIES.map((cat) => {
          const isSelected = selectedId === cat.id;
          return (
            <AnimatedPressable
              key={cat.id}
              onPress={() => onSelect(cat)}
              style={[
                styles.chip,
                {
                  backgroundColor: isSelected
                    ? cat.color
                    : Colors.dark.surfaceElevated,
                  borderColor: isSelected
                    ? cat.color
                    : Colors.dark.cardBorder,
                },
              ]}
            >
              <CategoryIcon
                icon={cat.icon}
                size={18}
                color={isSelected ? '#fff' : cat.color}
              />
              <Text
                style={[
                  styles.chipText,
                  { color: isSelected ? '#fff' : Colors.dark.textSecondary },
                ]}
              >
                {cat.name}
              </Text>
            </AnimatedPressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.dark.textSecondary,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  scroll: {
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
  },
});
