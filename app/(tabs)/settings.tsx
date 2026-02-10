import React from 'react';
import { StyleSheet, Text, View, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GradientBackground } from '../../components/ui/GradientBackground';
import { GlassCard } from '../../components/ui/GlassCard';
import { AnimatedPressable } from '../../components/ui/AnimatedPressable';
import { Colors } from '../../constants/colors';
import { APP_CONFIG } from '../../constants/config';
import { useAuthStore } from '../../stores/authStore';

export default function SettingsScreen() {
  const { user, signOut } = useAuthStore();

  const handleSignOut = () => {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: signOut,
      },
    ]);
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
        </View>

        <View style={styles.content}>
          {/* User card */}
          <GlassCard style={styles.userCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {(user?.name ?? '?')[0].toUpperCase()}
              </Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user?.name ?? 'User'}</Text>
              <Text style={styles.userEmail}>{user?.email ?? ''}</Text>
            </View>
          </GlassCard>

          {/* About */}
          <GlassCard style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>About</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>App</Text>
              <Text style={styles.infoValue}>{APP_CONFIG.name}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Version</Text>
              <Text style={styles.infoValue}>1.0.0</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Built for</Text>
              <Text style={styles.infoValue}>Chase & Tyna</Text>
            </View>
          </GlassCard>

          {/* Notifications info */}
          <GlassCard style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Notifications</Text>
            <Text style={styles.settingDescription}>
              Event reminders are sent 30 minutes before by default. You
              can customize this per event when creating or editing.
            </Text>
          </GlassCard>

          {/* Sign out */}
          <AnimatedPressable
            style={styles.signOutButton}
            onPress={handleSignOut}
          >
            <Text style={styles.signOutText}>Sign Out</Text>
          </AnimatedPressable>

          {/* Footer */}
          <Text style={styles.footer}>
            Made with {'\u2764\uFE0F'} for your family
          </Text>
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
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 16,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.dark.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.dark.text,
  },
  userEmail: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  sectionCard: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.dark.text,
    marginBottom: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  infoLabel: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  infoValue: {
    fontSize: 14,
    color: Colors.dark.text,
    fontWeight: '500',
  },
  settingDescription: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    lineHeight: 20,
  },
  signOutButton: {
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: Colors.dark.danger + '15',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.dark.danger + '30',
    marginTop: 8,
  },
  signOutText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.dark.danger,
  },
  footer: {
    textAlign: 'center',
    fontSize: 13,
    color: Colors.dark.textMuted,
    marginTop: 20,
  },
});
