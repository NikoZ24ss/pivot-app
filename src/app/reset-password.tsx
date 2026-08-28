import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthButton } from '@/components/auth/auth-button';
import { AuthTextField } from '@/components/auth/auth-text-field';
import { colors, FontFamily, Spacing } from '@/constants/theme';
import { supabase } from '@/lib/supabase';

// Reached only via the deep link from the password-reset email (see
// forgot-password.tsx and docs/reset-password.html) -- deliberately outside
// every Stack.Protected group in the root layout so it stays reachable (and
// stays put once exchangeCodeForSession below establishes a session)
// regardless of the signed-in/signed-out guard state.
export default function ResetPasswordScreen() {
  const router = useRouter();
  const { code } = useLocalSearchParams<{ code?: string }>();
  const exchangeStarted = useRef(false);

  const [exchanging, setExchanging] = useState(!!code);
  const [exchangeFailed, setExchangeFailed] = useState(false);
  const linkError =
    !code || exchangeFailed ? 'This reset link is invalid or has expired.' : null;

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!code || exchangeStarted.current) return;
    exchangeStarted.current = true;

    supabase.auth.exchangeCodeForSession(code).then(({ error }) => {
      if (error) setExchangeFailed(true);
      setExchanging(false);
    });
  }, [code]);

  async function handleSubmit() {
    setFormError(null);
    if (password.length < 6) {
      setFormError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setFormError('Passwords don’t match.');
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSubmitting(false);

    if (error) {
      setFormError(error.message);
      return;
    }

    setDone(true);
    await supabase.auth.signOut();
    router.replace('/(auth)/sign-in');
  }

  if (exchanging) {
    return (
      <View style={styles.centerScreen}>
        <ActivityIndicator color={colors.ember} />
      </View>
    );
  }

  if (linkError) {
    return (
      <View style={styles.centerScreen}>
        <Text style={styles.title}>PIVOT</Text>
        <Text style={styles.subtitle}>{linkError}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <SafeAreaView style={styles.flex}>
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
            <Text style={styles.title}>Set a new password</Text>
            <Text style={styles.subtitle}>Choose a new password for your account.</Text>

            <View style={styles.form}>
              <AuthTextField
                label="New password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                textContentType="newPassword"
                placeholder="••••••••"
                editable={!done}
              />
              <AuthTextField
                label="Confirm password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                textContentType="newPassword"
                placeholder="••••••••"
                editable={!done}
              />

              {formError && <Text style={styles.error}>{formError}</Text>}
              {done && <Text style={styles.success}>Password updated — signing you out…</Text>}

              <AuthButton
                label="Update password"
                onPress={handleSubmit}
                loading={submitting}
                disabled={done}
              />
            </View>
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.navy,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
  },
  title: {
    fontFamily: FontFamily.display,
    fontSize: 36,
    color: colors.mist,
    letterSpacing: 1,
  },
  subtitle: {
    fontFamily: FontFamily.body,
    fontSize: 15,
    color: colors.slate,
    marginTop: -Spacing.three,
    textAlign: 'center',
  },
  form: {
    gap: Spacing.three,
  },
  error: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: colors.ember,
  },
  success: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: colors.slate,
  },
  centerScreen: {
    flex: 1,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
  },
});
