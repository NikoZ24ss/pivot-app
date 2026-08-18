import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthButton } from '@/components/auth/auth-button';
import { FollowingSection } from '@/components/profile/following-section';
import { colors, FontFamily, radius, Spacing } from '@/constants/theme';
import { useCompleteOnboarding, useFavoriteTeamActions } from '@/hooks/use-profile';

const STEP_COUNT = 3;

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <SafeAreaView style={styles.flex}>
          <View style={styles.dotsRow}>
            {Array.from({ length: STEP_COUNT }).map((_, index) => (
              <View key={index} style={[styles.dot, index === step && styles.dotActive]} />
            ))}
          </View>

          {step === 0 && <WelcomeStep onNext={() => setStep(1)} />}
          {step === 1 && <TeamsStep onNext={() => setStep(2)} />}
          {step === 2 && <DoneStep />}
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}

function WelcomeStep({ onNext }: { onNext: () => void }) {
  return (
    <View style={styles.stepContent}>
      <View style={styles.stepBody}>
        <Text style={styles.eyebrow}>WELCOME TO PIVOT</Text>
        <Text style={styles.headline}>Sports are better together.</Text>
        <Text style={styles.body}>
          PIVOT connects sports fans like never before. Discover local watch parties, meet fellow
          fans, and never watch alone.
        </Text>
      </View>
      <AuthButton label="Get started" onPress={onNext} />
    </View>
  );
}

function TeamsStep({ onNext }: { onNext: () => void }) {
  const { teams, addTeam, removeTeam, error } = useFavoriteTeamActions();

  return (
    <View style={styles.stepContent}>
      <View style={styles.stepBody}>
        <View style={styles.skipRow}>
          <Pressable onPress={onNext} hitSlop={8}>
            <Text style={styles.skipLabel}>Skip for now</Text>
          </Pressable>
        </View>
        <Text style={styles.eyebrow}>PERSONALIZE YOUR FEED</Text>
        <Text style={styles.headline}>Follow your teams.</Text>
        <Text style={styles.body}>
          Add a few favorites and we&apos;ll surface their watch parties first. You can always
          change these later from your profile.
        </Text>
        <FollowingSection teams={teams} onAddTeam={addTeam} onRemoveTeam={removeTeam} error={error} />
      </View>
      <AuthButton label="Continue" onPress={onNext} />
    </View>
  );
}

function DoneStep() {
  const completeOnboarding = useCompleteOnboarding();
  const [error, setError] = useState<string | null>(null);

  async function handleFinish() {
    setError(null);
    try {
      await completeOnboarding.mutateAsync();
      // The root layout's guard picks up onboarding_completed flipping to
      // true and redirects to (tabs) on its own -- nothing to do here.
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  }

  return (
    <View style={styles.stepContent}>
      <View style={styles.stepBody}>
        <Text style={styles.eyebrow}>READY TO GO</Text>
        <Text style={styles.headline}>You&apos;re all set.</Text>
        <Text style={styles.body}>Time to find your next watch party.</Text>
        {error && <Text style={styles.error}>{error}</Text>}
      </View>
      <AuthButton label="Let's go" onPress={handleFinish} loading={completeOnboarding.isPending} />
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
  dotsRow: {
    flexDirection: 'row',
    gap: Spacing.one,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
  },
  dot: {
    width: 20,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.navyCardHi,
  },
  dotActive: {
    backgroundColor: colors.ember,
  },
  stepContent: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.five,
    paddingBottom: Spacing.four,
  },
  stepBody: {
    gap: Spacing.three,
  },
  skipRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  skipLabel: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 14,
    color: colors.slate,
  },
  eyebrow: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 12,
    letterSpacing: 1.5,
    color: colors.ember,
  },
  headline: {
    fontFamily: FontFamily.display,
    fontSize: 36,
    lineHeight: 38,
    color: colors.mist,
    letterSpacing: 0.5,
  },
  body: {
    fontFamily: FontFamily.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.slate,
  },
  error: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: colors.ember,
  },
});
