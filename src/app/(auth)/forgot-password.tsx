import { Link, useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthButton } from '@/components/auth/auth-button';
import { AuthTextField } from '@/components/auth/auth-text-field';
import { colors, FontFamily, radius, Spacing } from '@/constants/theme';
import { supabase } from '@/lib/supabase';

// This page lives at pivotme.xyz/reset-password.html and immediately
// forwards to the app via its custom URL scheme (see docs/reset-password.html)
// -- a plain scheme link doesn't reliably deliver an OS-level app-open prompt
// out of most mail clients, an https link does.
const RESET_PASSWORD_REDIRECT_URL = 'https://pivotme.xyz/reset-password.html';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit() {
    setError(null);
    if (!email) {
      setError('Enter your email.');
      return;
    }

    setSubmitting(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: RESET_PASSWORD_REDIRECT_URL,
    });
    setSubmitting(false);

    if (resetError) {
      setError(resetError.message);
      return;
    }

    setSent(true);
  }

  if (sent) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.flex}>
          <View style={styles.scrollContent}>
            <Text style={styles.title}>PIVOT</Text>
            <Text style={styles.subtitle}>
              Check your email for a link to reset your password.
            </Text>
            <Link href="/(auth)/sign-in" style={styles.footerLink}>
              Back to sign in
            </Link>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <SafeAreaView style={styles.flex}>
          <View style={styles.headerRow}>
            <Pressable
              onPress={() => router.back()}
              hitSlop={8}
              style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}>
              <ChevronLeft size={22} color={colors.mist} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
            <Text style={styles.title}>Reset password</Text>
            <Text style={styles.subtitle}>
              Enter your email and we&apos;ll send you a link to reset your password.
            </Text>

            <View style={styles.form}>
              <AuthTextField
                label="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                textContentType="emailAddress"
                placeholder="you@example.com"
              />

              {error && <Text style={styles.error}>{error}</Text>}

              <AuthButton label="Send reset link" onPress={handleSubmit} loading={submitting} />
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
  headerRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.navyCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonPressed: {
    backgroundColor: colors.navyCardHi,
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
  },
  form: {
    gap: Spacing.three,
  },
  error: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: colors.ember,
  },
  footerLink: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 14,
    color: colors.ember,
  },
});
