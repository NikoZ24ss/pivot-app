import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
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
import { VenueSearchField } from '@/components/host/venue-search-field';
import { colors, FontFamily, radius, Spacing } from '@/constants/theme';
import { useCreateWatchParty } from '@/hooks/use-create-watch-party';
import { useUpdateWatchParty } from '@/hooks/use-update-watch-party';
import { useUserLocation } from '@/hooks/use-user-location';
import { useWatchPartyDetail } from '@/hooks/use-watch-party-detail';
import { useAuth } from '@/lib/auth';
import type { VenueSearchResult } from '@/hooks/use-venue-search';

function defaultStartTime() {
  return new Date(Date.now() + 1000 * 60 * 60 * 2);
}

export default function HostScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { partyId } = useLocalSearchParams<{ partyId?: string }>();
  const isEditing = !!partyId;

  const { data: existingParty, isPending: existingPartyPending } = useWatchPartyDetail(partyId);
  const createWatchParty = useCreateWatchParty();
  const updateWatchParty = useUpdateWatchParty();
  const submitting = isEditing ? updateWatchParty.isPending : createWatchParty.isPending;

  const [team, setTeam] = useState('');
  const [opponent, setOpponent] = useState('');
  const [venue, setVenue] = useState<VenueSearchResult | null>(null);
  const [perkTitle, setPerkTitle] = useState('');
  const [startsAt, setStartsAt] = useState(defaultStartTime);

  const [error, setError] = useState<string | null>(null);

  const prefilled = useRef(false);
  useEffect(() => {
    if (!isEditing || prefilled.current || !existingParty || !existingParty.venue) return;
    prefilled.current = true;

    setTeam(existingParty.team);
    setOpponent(existingParty.opponent ?? '');
    setVenue({
      name: existingParty.venue.name,
      address: existingParty.venue.address ?? '',
      lat: existingParty.venue.lat ?? 0,
      lng: existingParty.venue.lng ?? 0,
    });
    setPerkTitle(existingParty.perks[0]?.title ?? '');
    setStartsAt(new Date(existingParty.startsAt));
  }, [isEditing, existingParty]);

  // Device location is only used to bias search results toward nearby
  // places (see VenueSearchField / useVenueSearch) — the venue's actual
  // stored coordinates always come from the selected Google Places result,
  // never from the device's GPS. Don't wire `coords` below into the party
  // submission.
  const { coords } = useUserLocation();

  const canSubmit = team.trim().length > 0 && !!venue && !submitting;

  async function handleSubmit() {
    if (!user || !venue) return;
    setError(null);

    try {
      if (isEditing && existingParty) {
        await updateWatchParty.mutateAsync({
          id: existingParty.id,
          venueId: existingParty.venueId,
          team: team.trim(),
          opponent: opponent.trim(),
          venueName: venue.name,
          address: venue.address,
          coords: { lat: venue.lat, lng: venue.lng },
          startsAt,
          perkTitle: perkTitle.trim(),
        });
        router.replace({ pathname: '/party/[id]', params: { id: existingParty.id } });
        return;
      }

      const { id } = await createWatchParty.mutateAsync({
        hostId: user.id,
        team: team.trim(),
        opponent: opponent.trim(),
        venueName: venue.name,
        address: venue.address,
        coords: { lat: venue.lat, lng: venue.lng },
        startsAt,
        perkTitle: perkTitle.trim(),
      });
      router.replace({ pathname: '/party/[id]', params: { id, team: team.trim() } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  }

  if (isEditing && existingPartyPending) {
    return (
      <View style={styles.centerScreen}>
        <ActivityIndicator color={colors.ember} />
      </View>
    );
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
            <Text style={styles.title}>{isEditing ? 'Edit Watch Party' : 'Host a Watch Party'}</Text>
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
              <VenueSearchField
                selected={venue}
                onSelect={setVenue}
                onClear={() => setVenue(null)}
                locationBias={coords}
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

              {error && <Text style={styles.error}>{error}</Text>}

              <AuthButton
                label={isEditing ? 'Save changes' : 'Publish watch party'}
                onPress={handleSubmit}
                disabled={!canSubmit}
                loading={submitting}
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
  error: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: colors.ember,
  },
  centerScreen: {
    flex: 1,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
