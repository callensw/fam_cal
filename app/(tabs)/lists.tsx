import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GradientBackground } from '../../components/ui/GradientBackground';
import { AnimatedPressable } from '../../components/ui/AnimatedPressable';
import { GroceryList } from '../../components/lists/GroceryList';
import { TodoList } from '../../components/lists/TodoList';
import { Colors } from '../../constants/colors';

type ListTab = 'grocery' | 'todos';

export default function ListsScreen() {
  const [activeTab, setActiveTab] = useState<ListTab>('grocery');

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Lists</Text>

          {/* Tab toggle */}
          <View style={styles.tabToggle}>
            <AnimatedPressable
              style={[
                styles.tab,
                activeTab === 'grocery' ? styles.tabActive : undefined,
              ]}
              onPress={() => setActiveTab('grocery')}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === 'grocery' ? styles.tabTextActive : undefined,
                ]}
              >
                {'\uD83D\uDED2'} Grocery
              </Text>
            </AnimatedPressable>
            <AnimatedPressable
              style={[
                styles.tab,
                activeTab === 'todos' ? styles.tabActive : undefined,
              ]}
              onPress={() => setActiveTab('todos')}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === 'todos' ? styles.tabTextActive : undefined,
                ]}
              >
                {'\u2705'} Tasks
              </Text>
            </AnimatedPressable>
          </View>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {activeTab === 'grocery' ? <GroceryList /> : <TodoList />}
        </View>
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
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: Colors.dark.text,
    marginBottom: 16,
  },
  tabToggle: {
    flexDirection: 'row',
    backgroundColor: Colors.dark.surfaceElevated,
    borderRadius: 10,
    padding: 3,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: Colors.dark.accent,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.dark.textMuted,
  },
  tabTextActive: {
    color: '#fff',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
});
