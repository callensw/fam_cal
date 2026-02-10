import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { APP_CONFIG } from '../constants/config';
import { registerForPushNotifications, savePushToken } from '../lib/notifications';

interface UserProfile {
  id: string;
  email: string;
  name: string;
}

interface AuthState {
  user: UserProfile | null;
  loading: boolean;
  initialized: boolean;

  initialize: () => Promise<void>;
  signInWithMagicLink: (email: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: false,
  initialized: false,

  initialize: async () => {
    try {
      set({ loading: true });

      const { data: { session } } = await supabase.auth.getSession();

      if (session?.user) {
        const email = session.user.email?.toLowerCase() ?? '';

        if (!APP_CONFIG.allowedEmails.includes(email)) {
          await supabase.auth.signOut();
          set({ user: null, loading: false, initialized: true });
          return;
        }

        // Upsert the user in fc_users
        const name = APP_CONFIG.userNames[email] ?? email.split('@')[0];
        const { data: profile } = await supabase
          .from('fc_users')
          .upsert(
            { email, name, id: session.user.id },
            { onConflict: 'email' }
          )
          .select()
          .single();

        // Register push token
        const token = await registerForPushNotifications();
        if (token && profile) {
          await savePushToken(profile.id, token);
        }

        set({
          user: profile
            ? { id: profile.id, email: profile.email, name: profile.name }
            : { id: session.user.id, email, name },
          loading: false,
          initialized: true,
        });
      } else {
        set({ user: null, loading: false, initialized: true });
      }
    } catch (err) {
      console.error('Auth init error:', err);
      set({ user: null, loading: false, initialized: true });
    }

    // Listen for auth changes
    supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        const email = session.user.email?.toLowerCase() ?? '';

        if (!APP_CONFIG.allowedEmails.includes(email)) {
          await supabase.auth.signOut();
          set({ user: null });
          return;
        }

        const name = APP_CONFIG.userNames[email] ?? email.split('@')[0];
        const { data: profile } = await supabase
          .from('fc_users')
          .upsert(
            { email, name, id: session.user.id },
            { onConflict: 'email' }
          )
          .select()
          .single();

        const token = await registerForPushNotifications();
        if (token && profile) {
          await savePushToken(profile.id, token);
        }

        set({
          user: profile
            ? { id: profile.id, email: profile.email, name: profile.name }
            : { id: session.user.id, email, name },
        });
      } else if (event === 'SIGNED_OUT') {
        set({ user: null });
      }
    });
  },

  signInWithMagicLink: async (email: string) => {
    const normalizedEmail = email.toLowerCase().trim();

    if (!APP_CONFIG.allowedEmails.includes(normalizedEmail)) {
      return { error: 'This app is private. Only authorized users can sign in.' };
    }

    set({ loading: true });

    const { error } = await supabase.auth.signInWithOtp({
      email: normalizedEmail,
    });

    set({ loading: false });

    if (error) {
      return { error: error.message };
    }

    return { error: null };
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ user: null });
  },
}));
