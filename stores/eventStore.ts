import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { isSameDay, parseISO } from '../lib/date-utils';

export interface CalendarEvent {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  start_time: string;
  end_time: string | null;
  all_day: boolean;
  category_id: string | null;
  created_by: string | null;
  is_recurring: boolean;
  recurrence_rule: any;
  reminder_minutes: number[];
  created_at: string;
  updated_at: string;
}

export interface EventInput {
  title: string;
  description?: string;
  location?: string;
  start_time: string;
  end_time?: string;
  all_day?: boolean;
  category_id?: string | null;
  created_by?: string;
  is_recurring?: boolean;
  recurrence_rule?: any;
  reminder_minutes?: number[];
}

interface EventState {
  events: CalendarEvent[];
  loading: boolean;

  fetchEvents: (startDate: string, endDate: string) => Promise<void>;
  fetchAllEvents: () => Promise<void>;
  createEvent: (event: EventInput) => Promise<CalendarEvent | null>;
  updateEvent: (id: string, updates: Partial<EventInput>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  getEventsForDay: (date: Date) => CalendarEvent[];
  subscribeToRealtime: () => () => void;
}

export const useEventStore = create<EventState>((set, get) => ({
  events: [],
  loading: false,

  fetchEvents: async (startDate: string, endDate: string) => {
    set({ loading: true });
    const { data, error } = await supabase
      .from('fc_events')
      .select('*')
      .gte('start_time', startDate)
      .lte('start_time', endDate)
      .order('start_time', { ascending: true });

    if (error) {
      console.error('Error fetching events:', error);
      set({ loading: false });
      return;
    }

    set({ events: data ?? [], loading: false });
  },

  fetchAllEvents: async () => {
    set({ loading: true });
    const { data, error } = await supabase
      .from('fc_events')
      .select('*')
      .order('start_time', { ascending: true });

    if (error) {
      console.error('Error fetching events:', error);
      set({ loading: false });
      return;
    }

    set({ events: data ?? [], loading: false });
  },

  createEvent: async (event: EventInput) => {
    const { data, error } = await supabase
      .from('fc_events')
      .insert({
        ...event,
        reminder_minutes: event.reminder_minutes ?? [30],
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating event:', error);
      return null;
    }

    if (data) {
      set((state) => ({
        events: [...state.events, data].sort(
          (a, b) =>
            new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
        ),
      }));
    }

    return data;
  },

  updateEvent: async (id: string, updates: Partial<EventInput>) => {
    const { error } = await supabase
      .from('fc_events')
      .update(updates)
      .eq('id', id);

    if (error) {
      console.error('Error updating event:', error);
      return;
    }

    set((state) => ({
      events: state.events
        .map((e) => (e.id === id ? { ...e, ...updates } : e))
        .sort(
          (a, b) =>
            new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
        ),
    }));
  },

  deleteEvent: async (id: string) => {
    const { error } = await supabase
      .from('fc_events')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting event:', error);
      return;
    }

    set((state) => ({
      events: state.events.filter((e) => e.id !== id),
    }));
  },

  getEventsForDay: (date: Date) => {
    return get().events.filter((event) =>
      isSameDay(parseISO(event.start_time), date)
    );
  },

  subscribeToRealtime: () => {
    const channel = supabase
      .channel('fc_events_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'fc_events' },
        (payload) => {
          const state = get();
          if (payload.eventType === 'INSERT') {
            const newEvent = payload.new as CalendarEvent;
            if (!state.events.find((e) => e.id === newEvent.id)) {
              set({
                events: [...state.events, newEvent].sort(
                  (a, b) =>
                    new Date(a.start_time).getTime() -
                    new Date(b.start_time).getTime()
                ),
              });
            }
          } else if (payload.eventType === 'UPDATE') {
            set({
              events: state.events.map((e) =>
                e.id === (payload.new as CalendarEvent).id
                  ? (payload.new as CalendarEvent)
                  : e
              ),
            });
          } else if (payload.eventType === 'DELETE') {
            set({
              events: state.events.filter(
                (e) => e.id !== (payload.old as any).id
              ),
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },
}));
