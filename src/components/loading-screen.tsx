import { StyleSheet, View } from 'react-native';

import { colors } from '@/constants/theme';

export function LoadingScreen() {
  return <View style={styles.container} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.navy,
  },
});
