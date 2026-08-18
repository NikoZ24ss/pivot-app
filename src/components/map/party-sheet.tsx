import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { PersonAvatar } from '@/components/home/person-avatar';
import { CrowdEnergyBadge } from '@/components/map/crowd-energy-badge';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { colors, FontFamily, radius, Spacing } from '@/constants/theme';
import { useAttendeesPreview } from '@/hooks/use-watch-party-detail';
import { formatMatchup } from '@/lib/text';
import type { WatchParty } from '@/types/watch-party';

type PartySheetProps = {
  party: WatchParty | null;
  onClose: () => void;
};

export function PartySheet({ party, onClose }: PartySheetProps) {
  const router = useRouter();
  const { data: attendees = [], isPending: attendeesPending } = useAttendeesPreview(party?.id, 4);
  const extraCount = Math.max((party?.attendeeCount ?? 0) - attendees.length, 0);

  function handleViewDetails() {
    if (!party) return;
    const id = party.id;
    onClose();
    router.push({ pathname: '/party/[id]', params: { id } });
  }

  return (
    <BottomSheet visible={!!party} onClose={onClose}>
      <Text style={styles.venueName} numberOfLines={1}>
        {party?.venue?.name ?? 'Venue TBA'}
      </Text>
      <Text style={styles.matchup} numberOfLines={1}>
        {party ? formatMatchup(party.team, party.opponent) : ''}
      </Text>

      <View style={styles.badgeRow}>
        <CrowdEnergyBadge attendeeCount={party?.attendeeCount ?? 0} />
        <Text style={styles.attendeeCountText}>{party?.attendeeCount ?? 0} going</Text>
      </View>

      {attendeesPending ? (
        <View style={styles.attendeesSection}>
          <Text style={styles.attendeesLabel}>Who&apos;s going</Text>
          <ActivityIndicator size="small" color={colors.slate} />
        </View>
      ) : (
        attendees.length > 0 && (
          <View style={styles.attendeesSection}>
            <Text style={styles.attendeesLabel}>Who&apos;s going</Text>
            <View style={styles.attendeesRow}>
              {attendees.map((attendee, index) => (
                <View
                  key={attendee.userId}
                  style={[styles.attendeeWrap, index > 0 && styles.attendeeOverlap]}>
                  <PersonAvatar name={attendee.displayName} color={attendee.avatarColor} size={32} />
                </View>
              ))}
              {extraCount > 0 && (
                <View style={[styles.moreBadge, styles.attendeeOverlap]}>
                  <Text style={styles.moreBadgeText}>+{extraCount}</Text>
                </View>
              )}
            </View>
          </View>
        )
      )}

      <Pressable
        onPress={handleViewDetails}
        style={({ pressed }) => [styles.viewButton, pressed && styles.viewButtonPressed]}>
        <Text style={styles.viewButtonText}>View details</Text>
      </Pressable>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  venueName: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 18,
    color: colors.mist,
  },
  matchup: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: colors.slate,
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    marginTop: Spacing.three,
  },
  attendeeCountText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 13,
    color: colors.slate,
  },
  attendeesSection: {
    marginTop: Spacing.three,
    gap: Spacing.one,
  },
  attendeesLabel: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 12,
    color: colors.slateDim,
  },
  attendeesRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  attendeeWrap: {
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.navyCard,
  },
  attendeeOverlap: {
    marginLeft: -10,
  },
  moreBadge: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    backgroundColor: colors.navyCardHi,
    borderWidth: 2,
    borderColor: colors.navyCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreBadgeText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 11,
    color: colors.mist,
  },
  viewButton: {
    marginTop: Spacing.four,
    borderRadius: radius.md,
    backgroundColor: colors.ember,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  viewButtonPressed: {
    opacity: 0.85,
  },
  viewButtonText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 15,
    color: colors.navy,
  },
});
