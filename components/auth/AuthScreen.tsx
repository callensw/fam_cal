import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AnimatedPressable } from '../ui/AnimatedPressable';
import { useAuthStore } from '../../stores/authStore';
import { Colors } from '../../constants/colors';
import { APP_CONFIG } from '../../constants/config';

export function AuthScreen() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const { signInWithMagicLink, loading } = useAuthStore();

  const handleSend = async () => {
    if (!email.trim()) return;

    const { error } = await signInWithMagicLink(email);

    if (error) {
      Alert.alert('Unable to sign in', error);
      return;
    }

    setSent(true);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#4A2545', '#1A1A2E', '#0F0D1A']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      <KeyboardAvoidingView
        style={styles.content}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.header}>
          <Text style={styles.logo}>{APP_CONFIG.name}</Text>
          <Text style={styles.tagline}>{APP_CONFIG.tagline}</Text>
        </View>

        {sent ? (
          <View style={styles.sentContainer}>
            <Text style={styles.sentEmoji}>{'\u2728'}</Text>
            <Text style={styles.sentTitle}>Check your email</Text>
            <Text style={styles.sentBody}>
              We sent a magic link to {email}. Tap it to sign in.
            </Text>
            <AnimatedPressable
              style={styles.retryButton}
              onPress={() => setSent(false)}
            >
              <Text style={styles.retryText}>Use a different email</Text>
            </AnimatedPressable>
          </View>
        ) : (
          <View style={styles.form}>
            <Text style={styles.inputLabel}>Your email</Text>
            <TextInput
              style={styles.input}
              placeholder="name@example.com"
              placeholderTextColor={Colors.dark.textMuted}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="emailAddress"
              autoFocus
            />
            <AnimatedPressable
              style={[
                styles.button,
                loading ? styles.buttonDisabled : undefined,
              ]}
              onPress={handleSend}
              disabled={loading || !email.trim()}
            >
              <Text style={styles.buttonText}>
                {loading ? 'Sending...' : 'Send magic link'}
              </Text>
            </AnimatedPressable>
          </View>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logo: {
    fontSize: 40,
    fontWeight: '700',
    color: Colors.dark.text,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
    marginTop: 8,
    fontStyle: 'italic',
  },
  form: {
    gap: 16,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.dark.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  input: {
    backgroundColor: Colors.dark.surfaceElevated,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: Colors.dark.text,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  button: {
    backgroundColor: Colors.dark.accent,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  sentContainer: {
    alignItems: 'center',
    gap: 12,
  },
  sentEmoji: {
    fontSize: 48,
  },
  sentTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.dark.text,
  },
  sentBody: {
    fontSize: 15,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  retryButton: {
    marginTop: 16,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  retryText: {
    color: Colors.dark.accent,
    fontSize: 14,
    fontWeight: '600',
  },
});
