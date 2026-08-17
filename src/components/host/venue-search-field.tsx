import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, FontFamily, Spacing } from '@/constants/theme';
import { useVenueSearch, type VenueSearchResult } from '@/hooks/use-venue-search';

type VenueSearchFieldProps = {
  selected: VenueSearchResult | null;
  onSelect: (place: VenueSearchResult) => void;
  onClear: () => void;
  // Bias only — ranks nearby results higher, never used as the venue's
  // stored location. See useVenueSearch.
  locationBias: { lat: number; lng: number } | null;
};

export function VenueSearchField({ selected, onSelect, onClear, locationBias }: VenueSearchFieldProps) {
  const [query, setQuery] = useState('');
  const { results, isSearching, error } = useVenueSearch(query, locationBias);

  if (selected) {
    return (
      <View style={styles.wrapper}>
        <Text style={styles.label}>Venue</Text>
        <View style={styles.selectedCard}>
          <View style={styles.selectedTextGroup}>
            <Text style={styles.selectedName} numberOfLines={1}>
              {selected.name}
            </Text>
            <Text style={styles.selectedAddress} numberOfLines={2}>
              {selected.address}
            </Text>
          </View>
          <Pressable
            onPress={onClear}
            hitSlop={8}
            style={({ pressed }) => [styles.clearButton, pressed && styles.clearButtonPressed]}>
            <Feather name="x" size={16} color={colors.slate} />
          </Pressable>
        </View>
      </View>
    );
  }

  const showDropdown = query.trim().length > 0;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>Venue</Text>
      <View style={styles.inputRow}>
        <Feather name="search" size={16} color={colors.slateDim} style={styles.searchIcon} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search for a venue"
          placeholderTextColor={colors.slateDim}
          style={styles.input}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {isSearching && <ActivityIndicator size="small" color={colors.slate} />}
      </View>

      {showDropdown && !isSearching && error && (
        <Text style={styles.errorText}>Search failed — check your connection</Text>
      )}

      {showDropdown && results.length > 0 && (
        <View style={styles.dropdown}>
          {results.map((place, index) => (
            <Pressable
              key={`${place.name}-${place.lat}-${place.lng}`}
              onPress={() => onSelect(place)}
              style={({ pressed }) => [
                styles.resultRow,
                index < results.length - 1 && styles.resultRowDivider,
                pressed && styles.resultRowPressed,
              ]}>
              <Text style={styles.resultName} numberOfLines={1}>
                {place.name}
              </Text>
              <Text style={styles.resultAddress} numberOfLines={1}>
                {place.address}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      {showDropdown && !isSearching && !error && results.length === 0 && query.trim().length >= 3 && (
        <Text style={styles.emptyText}>No venues found</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  label: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 13,
    color: colors.slate,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    backgroundColor: colors.navyCard,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
  },
  searchIcon: {
    marginTop: 1,
  },
  input: {
    flex: 1,
    paddingVertical: Spacing.three,
    color: colors.mist,
    fontFamily: FontFamily.body,
    fontSize: 15,
  },
  dropdown: {
    backgroundColor: colors.navyCard,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    overflow: 'hidden',
  },
  resultRow: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    gap: 2,
  },
  resultRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  resultRowPressed: {
    backgroundColor: colors.navyCardHi,
  },
  resultName: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 14,
    color: colors.mist,
  },
  resultAddress: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: colors.slate,
  },
  emptyText: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: colors.slateDim,
    paddingHorizontal: 2,
  },
  errorText: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: colors.ember,
    paddingHorizontal: 2,
  },
  selectedCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
    backgroundColor: colors.navyCard,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  selectedTextGroup: {
    flex: 1,
    gap: 2,
  },
  selectedName: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 15,
    color: colors.mist,
  },
  selectedAddress: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: colors.slate,
  },
  clearButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.navyCardHi,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearButtonPressed: {
    opacity: 0.7,
  },
});
