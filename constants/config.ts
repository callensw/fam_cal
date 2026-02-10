/**
 * App configuration — Hearthstone Family Calendar
 */

export const APP_CONFIG = {
  name: 'Hearthstone',
  tagline: 'Your family, in rhythm.',

  // Supabase — replace with your actual values
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'https://your-project.supabase.co',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? 'your-anon-key',

  // Allowed user emails — only these two can log in
  allowedEmails: [
    (process.env.EXPO_PUBLIC_USER_EMAIL_1 ?? 'chase@example.com').toLowerCase(),
    (process.env.EXPO_PUBLIC_USER_EMAIL_2 ?? 'tyna@example.com').toLowerCase(),
  ],

  // User display names keyed by email
  userNames: {
    [(process.env.EXPO_PUBLIC_USER_EMAIL_1 ?? 'chase@example.com').toLowerCase()]: 'Chase',
    [(process.env.EXPO_PUBLIC_USER_EMAIL_2 ?? 'tyna@example.com').toLowerCase()]: 'Tyna',
  } as Record<string, string>,

  // Default reminder in minutes before event
  defaultReminderMinutes: 30,

  // Reminder options available in the UI
  reminderOptions: [
    { label: 'At time of event', value: 0 },
    { label: '15 minutes before', value: 15 },
    { label: '30 minutes before', value: 30 },
    { label: '1 hour before', value: 60 },
    { label: '1 day before', value: 1440 },
  ],

  // Recurrence options
  recurrenceOptions: [
    { label: 'Does not repeat', value: null },
    { label: 'Daily', value: 'daily' },
    { label: 'Weekly', value: 'weekly' },
    { label: 'Biweekly', value: 'biweekly' },
    { label: 'Monthly', value: 'monthly' },
    { label: 'Yearly', value: 'yearly' },
  ],
} as const;
