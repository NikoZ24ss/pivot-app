import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, FontFamily, radius, Spacing } from '@/constants/theme';

type DateTimeFieldProps = {
  value: Date;
  onChange: (date: Date) => void;
};

function formatLabel(date: Date) {
  return date.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function DateTimeField({ value, onChange }: DateTimeFieldProps) {
  const [showPicker, setShowPicker] = useState(false);

  function handleChange(_event: DateTimePickerEvent, selected?: Date) {
    if (Platform.OS === 'android') {
      setShowPicker(false);
    }
    if (selected) {
      onChange(selected);
    }
  }

  return (
    <View>
      <Pressable
        onPress={() => setShowPicker(true)}
        style={({ pressed }) => [styles.input, pressed && styles.inputPressed]}>
        <Text style={styles.text}>{formatLabel(value)}</Text>
      </Pressable>
      {showPicker && (
        <DateTimePicker
          value={value}
          mode="datetime"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          minimumDate={new Date()}
          onChange={handleChange}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.navyCard,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  inputPressed: {
    backgroundColor: colors.navyCardHi,
  },
  text: {
    fontFamily: FontFamily.body,
    fontSize: 15,
    color: colors.mist,
  },
});
