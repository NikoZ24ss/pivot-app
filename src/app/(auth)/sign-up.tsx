import { Link } from 'expo-router';
import { useState } from 'react';
import {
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

// Where the confirmation email's link lands after Supabase confirms the
// address. Must also be in Supabase Auth's Redirect URLs allow-list; until it
// is, Supabase falls back to the Site URL (the homepage), as before.
const EMAIL_CONFIRMED_REDIRECT_URL = 'https://pivotme.xyz/confirmed.html';

export default function SignUpScreen() {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingConfirmation, setPendingConfirmation] = useState(false);

  async function handleSignUp() {
    setError(null);
    if (!displayName || !email || !password) {
      setError('Fill in your name, email, and password.');
      return;
    }

    setSubmitting(true);

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName },
        emailRedirectTo: EMAIL_CONFIRMED_REDIRECT_URL,
      },
    });

    setSubmitting(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    if (!data.session || !data.user) {
      // No session back yet: email confirmation is required, and the
      // `profiles` row insert only happens (via DB trigger, reading
      // raw_user_meta_data.display_name) once that confirmation lands.
      setPendingConfirmation(true);
      return;
    }

    // A session came back immediately (email confirmation disabled) — the
    // Stack.Protected guards in src/app/_layout.tsx pick up the new session
    // and redirect to Home on their own, nothing to do here.
  }

  if (pendingConfirmation) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.flex}>
          <View style={styles.scrollContent}>
            <Text style={styles.title}>PIVOT</Text>
            <Text style={styles.subtitle}>
              Check your email to confirm your account, then sign in.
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
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
            <Text style={styles.title}>PIVOT</Text>
            <Text style={styles.subtitle}>Create an account to host and join watch parties.</Text>

            <View style={styles.form}>
              <AuthTextField
                label="Display name"
                value={displayName}
                onChangeText={setDisplayName}
                textContentType="name"
                placeholder="Your name"
              />
              <AuthTextField
                label="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                textContentType="emailAddress"
                placeholder="you@example.com"
              />
              <AuthTextField
                label="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                textContentType="newPassword"
                placeholder="••••••••"
              />

              {error && <Text style={styles.error}>{error}</Text>}

              <AuthButton label="Sign up" onPress={handleSignUp} loading={submitting} />
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account?</Text>
              <Link href="/(auth)/sign-in" style={styles.footerLink}>
                Sign in
              </Link>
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
    fontSize: 48,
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
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  footerText: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: colors.slate,
  },
  footerLink: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 14,
    color: colors.ember,
  },
});
