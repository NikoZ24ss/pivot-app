import { CircleCheckBig } from 'lucide-react-native';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { BottomSheet } from '@/components/ui/bottom-sheet';
import { colors, FontFamily, radius, Spacing } from '@/constants/theme';
import { REPORT_REASONS, type ReportReason } from '@/hooks/use-watch-party-detail';

type Stage = 'report' | 'reported' | 'block';

type PostActionsSheetProps = {
  visible: boolean;
  stage: Stage;
  posterName: string;
  submitting: boolean;
  onClose: () => void;
  onSelectReason: (reason: ReportReason) => void;
  onConfirmBlock: () => void;
};

export function PostActionsSheet({
  visible,
  stage,
  posterName,
  submitting,
  onClose,
  onSelectReason,
  onConfirmBlock,
}: PostActionsSheetProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      {stage === 'report' && (
        <>
          <Text style={styles.title}>Report this post</Text>
          {REPORT_REASONS.map((reason) => (
            <Pressable
              key={reason}
              onPress={() => onSelectReason(reason)}
              disabled={submitting}
              style={({ pressed }) => [styles.option, pressed && styles.optionPressed]}>
              <Text style={styles.optionText}>{reason}</Text>
            </Pressable>
          ))}
          {submitting && <ActivityIndicator color={colors.ember} style={styles.spinner} />}
        </>
      )}

      {stage === 'reported' && (
        <View style={styles.confirmWrap}>
          <CircleCheckBig size={28} color={colors.ember} />
          <Text style={styles.confirmText}>Reported — thanks for letting us know</Text>
        </View>
      )}

      {stage === 'block' && (
        <>
          <Text style={styles.title}>Block {posterName}?</Text>
          <Text style={styles.subtitle}>
            You won&apos;t see posts from {posterName} anymore. This can be undone in Profile.
          </Text>
          <View style={styles.blockActions}>
            <Pressable onPress={onClose} disabled={submitting} style={styles.cancelButton}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable onPress={onConfirmBlock} disabled={submitting} style={styles.blockButton}>
              {submitting ? (
                <ActivityIndicator color={colors.mist} size="small" />
              ) : (
                <Text style={styles.blockButtonText}>Block</Text>
              )}
            </Pressable>
          </View>
        </>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 16,
    color: colors.mist,
  },
  subtitle: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: colors.slate,
    lineHeight: 20,
  },
  option: {
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  optionPressed: {
    backgroundColor: colors.navyCardHi,
  },
  optionText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 15,
    color: colors.mist,
  },
  spinner: {
    marginTop: Spacing.two,
  },
  confirmWrap: {
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.three,
  },
  confirmText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 14,
    color: colors.mist,
    textAlign: 'center',
  },
  blockActions: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: Spacing.three,
    borderRadius: radius.md,
    backgroundColor: colors.navyCardHi,
    alignItems: 'center',
  },
  cancelText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 14,
    color: colors.mist,
  },
  blockButton: {
    flex: 1,
    paddingVertical: Spacing.three,
    borderRadius: radius.md,
    backgroundColor: colors.ember,
    alignItems: 'center',
  },
  blockButtonText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 14,
    color: colors.mist,
  },
});
