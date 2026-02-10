import { create } from 'zustand';
import { supabase } from '../lib/supabase';

export interface GroceryItem {
  id: string;
  name: string;
  checked: boolean;
  added_by: string | null;
  created_at: string;
  checked_at: string | null;
}

export interface TodoItem {
  id: string;
  title: string;
  due_date: string | null;
  completed: boolean;
  completed_at: string | null;
  assigned_to: string | null;
  created_by: string | null;
  created_at: string;
}

interface ListState {
  groceryItems: GroceryItem[];
  todos: TodoItem[];
  loadingGrocery: boolean;
  loadingTodos: boolean;

  // Grocery
  fetchGroceryItems: () => Promise<void>;
  addGroceryItem: (name: string, userId: string) => Promise<void>;
  toggleGroceryItem: (id: string, checked: boolean) => Promise<void>;
  deleteGroceryItem: (id: string) => Promise<void>;
  clearCompletedGrocery: () => Promise<void>;

  // Todos
  fetchTodos: () => Promise<void>;
  addTodo: (title: string, userId: string, dueDate?: string) => Promise<void>;
  toggleTodo: (id: string, completed: boolean) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;

  // Realtime
  subscribeToRealtime: () => () => void;
}

export const useListStore = create<ListState>((set, get) => ({
  groceryItems: [],
  todos: [],
  loadingGrocery: false,
  loadingTodos: false,

  // ── Grocery ────────────────────────────────────

  fetchGroceryItems: async () => {
    set({ loadingGrocery: true });
    const { data, error } = await supabase
      .from('fc_grocery_items')
      .select('*')
      .order('checked', { ascending: true })
      .order('created_at', { ascending: false });

    if (!error) set({ groceryItems: data ?? [] });
    set({ loadingGrocery: false });
  },

  addGroceryItem: async (name: string, userId: string) => {
    const { data, error } = await supabase
      .from('fc_grocery_items')
      .insert({ name, added_by: userId })
      .select()
      .single();

    if (!error && data) {
      set((s) => ({ groceryItems: [data, ...s.groceryItems] }));
    }
  },

  toggleGroceryItem: async (id: string, checked: boolean) => {
    const updates: any = { checked, checked_at: checked ? new Date().toISOString() : null };
    await supabase.from('fc_grocery_items').update(updates).eq('id', id);

    set((s) => ({
      groceryItems: s.groceryItems.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    }));
  },

  deleteGroceryItem: async (id: string) => {
    await supabase.from('fc_grocery_items').delete().eq('id', id);
    set((s) => ({
      groceryItems: s.groceryItems.filter((item) => item.id !== id),
    }));
  },

  clearCompletedGrocery: async () => {
    const checkedIds = get()
      .groceryItems.filter((i) => i.checked)
      .map((i) => i.id);

    if (checkedIds.length === 0) return;

    await supabase.from('fc_grocery_items').delete().in('id', checkedIds);
    set((s) => ({
      groceryItems: s.groceryItems.filter((i) => !i.checked),
    }));
  },

  // ── Todos ──────────────────────────────────────

  fetchTodos: async () => {
    set({ loadingTodos: true });
    const { data, error } = await supabase
      .from('fc_todos')
      .select('*')
      .order('completed', { ascending: true })
      .order('due_date', { ascending: true, nullsFirst: false })
      .order('created_at', { ascending: false });

    if (!error) set({ todos: data ?? [] });
    set({ loadingTodos: false });
  },

  addTodo: async (title: string, userId: string, dueDate?: string) => {
    const { data, error } = await supabase
      .from('fc_todos')
      .insert({
        title,
        created_by: userId,
        due_date: dueDate || null,
      })
      .select()
      .single();

    if (!error && data) {
      set((s) => ({ todos: [data, ...s.todos] }));
    }
  },

  toggleTodo: async (id: string, completed: boolean) => {
    const updates: any = {
      completed,
      completed_at: completed ? new Date().toISOString() : null,
    };
    await supabase.from('fc_todos').update(updates).eq('id', id);

    set((s) => ({
      todos: s.todos.map((t) =>
        t.id === id ? { ...t, ...updates } : t
      ),
    }));
  },

  deleteTodo: async (id: string) => {
    await supabase.from('fc_todos').delete().eq('id', id);
    set((s) => ({ todos: s.todos.filter((t) => t.id !== id) }));
  },

  // ── Realtime ───────────────────────────────────

  subscribeToRealtime: () => {
    const groceryChannel = supabase
      .channel('fc_grocery_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'fc_grocery_items' },
        () => {
          get().fetchGroceryItems();
        }
      )
      .subscribe();

    const todoChannel = supabase
      .channel('fc_todo_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'fc_todos' },
        () => {
          get().fetchTodos();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(groceryChannel);
      supabase.removeChannel(todoChannel);
    };
  },
}));
