import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { ChevronLeft, CircleAlert } from 'lucide-react-native';
import { useEffect, useState } from 'react';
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
import { DateTimeField } from '@/components/host/date-time-field';
import { colors, FontFamily, radius, Spacing } from '@/constants/theme';
import { useCreateWatchParty } from '@/hooks/use-create-watch-party';
import { useAuth } from '@/lib/auth';

function defaultStartTime() {
  return new Date(Date.now() + 1000 * 60 * 60 * 2);
}

type LocationStatus = 'checking' | 'granted' | 'denied';

export default function HostScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const createWatchParty = useCreateWatchParty();

  const [team, setTeam] = useState('');
  const [opponent, setOpponent] = useState('');
  const [venueName, setVenueName] = useState('');
  const [address, setAddress] = useState('');
  const [perkTitle, setPerkTitle] = useState('');
  const [startsAt, setStartsAt] = useState(defaultStartTime);

  const [locationStatus, setLocationStatus] = useState<LocationStatus>('checking');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (cancelled) return;
        if (status !== 'granted') {
          setLocationStatus('denied');
          return;
        }
        const position = await Location.getCurrentPositionAsync({});
        if (cancelled) return;
        setCoords({ lat: position.coords.latitude, lng: position.coords.longitude });
        setLocationStatus('granted');
      } catch {
        if (!cancelled) setLocationStatus('denied');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const canSubmit =
    team.trim().length > 0 &&
    venueName.trim().length > 0 &&
    address.trim().length > 0 &&
    locationStatus === 'granted' &&
    !!coords &&
    !createWatchParty.isPending;

  async function handleSubmit() {
    if (!user || !coords) return;
    setError(null);

    try {
      const { id } = await createWatchParty.mutateAsync({
        hostId: user.id,
        team: team.trim(),
        opponent: opponent.trim(),
        venueName: venueName.trim(),
        address: address.trim(),
        coords,
        startsAt,
        perkTitle: perkTitle.trim(),
      });
      router.replace({ pathname: '/party/[id]', params: { id, team: team.trim() } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  }

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <SafeAreaView style={styles.flex} edges={['top']}>
          <View style={styles.headerRow}>
            <Pressable
              onPress={() => router.back()}
              hitSlop={8}
              style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}>
              <ChevronLeft size={22} color={colors.mist} />
            </Pressable>
            <Text style={styles.title}>Host a Watch Party</Text>
          </View>

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled">
            <View style={styles.form}>
              <AuthTextField label="Team" value={team} onChangeText={setTeam} placeholder="Orlando Magic" />
              <AuthTextField
                label="Opponent / occasion (optional)"
                value={opponent}
                onChangeText={setOpponent}
                placeholder="vs Miami Heat"
              />
              <AuthTextField
                label="Venue name"
                value={venueName}
                onChangeText={setVenueName}
                placeholder="Duffy's Sports Grill"
              />
              <AuthTextField
                label="Address"
                value={address}
                onChangeText={setAddress}
                placeholder="123 Main St, Orlando, FL"
              />

              <View>
                <Text style={styles.fieldLabel}>Date & time</Text>
                <DateTimeField value={startsAt} onChange={setStartsAt} />
              </View>

              <AuthTextField
                label="Perk for attendees (optional)"
                value={perkTitle}
                onChangeText={setPerkTitle}
                placeholder="Free wings"
              />

              {locationStatus === 'denied' && (
                <View style={styles.locationNotice}>
                  <CircleAlert size={14} color={colors.slate} />
                  <Text style={styles.locationNoticeText}>
                    Location needed to publish a watch party
                  </Text>
                </View>
              )}

              {error && <Text style={styles.error}>{error}</Text>}

              <AuthButton
                label="Publish watch party"
                onPress={handleSubmit}
                disabled={!canSubmit}
                loading={createWatchParty.isPending}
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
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
  title: {
    fontFamily: FontFamily.display,
    fontSize: 28,
    color: colors.mist,
    letterSpacing: 0.5,
  },
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.six,
  },
  form: {
    gap: Spacing.three,
  },
  fieldLabel: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 13,
    color: colors.slate,
    marginBottom: 6,
  },
  locationNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locationNoticeText: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: colors.slate,
  },
  error: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: colors.ember,
  },
});
