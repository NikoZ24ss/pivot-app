import { Check, Plus, X } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, FontFamily, radius, Spacing } from '@/constants/theme';

type FollowingSectionProps = {
  teams: string[];
  onAddTeam: (team: string) => void;
  onRemoveTeam: (team: string) => void;
  error?: string | null;
};

export function FollowingSection({ teams, onAddTeam, onRemoveTeam, error }: FollowingSectionProps) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');

  function handleSubmit() {
    const trimmed = draft.trim();
    if (trimmed) {
      onAddTeam(trimmed);
    }
    setDraft('');
    setAdding(false);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Following</Text>
      <View style={styles.chipRow}>
        {teams.map((team) => (
          <View key={team} style={styles.chip}>
            <Text style={styles.chipLabel}>{team}</Text>
            <Pressable onPress={() => onRemoveTeam(team)} hitSlop={8}>
              <X size={12} color={colors.slate} />
            </Pressable>
          </View>
        ))}

        {adding ? (
          <View style={styles.addInputRow}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Team name"
              placeholderTextColor={colors.slateDim}
              style={styles.addInput}
              autoFocus
              onSubmitEditing={handleSubmit}
              returnKeyType="done"
            />
            <Pressable onPress={handleSubmit} hitSlop={8}>
              <Check size={16} color={colors.ember} />
            </Pressable>
          </View>
        ) : (
          <Pressable
            onPress={() => setAdding(true)}
            style={({ pressed }) => [styles.addChip, pressed && styles.addChipPressed]}>
            <Plus size={14} color={colors.mist} />
          </Pressable>
        )}
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.four,
    gap: Spacing.two,
  },
  title: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 16,
    color: colors.mist,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.navyCard,
    borderRadius: radius.full,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one + 2,
  },
  chipLabel: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 13,
    color: colors.mist,
  },
  addChip: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    backgroundColor: colors.navyCard,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addChipPressed: {
    backgroundColor: colors.navyCardHi,
  },
  addInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.navyCard,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
  addInput: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 13,
    color: colors.mist,
    minWidth: 90,
    padding: 0,
  },
  errorText: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: colors.ember,
  },
});
