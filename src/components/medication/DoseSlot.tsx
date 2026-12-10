import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';
import { DoseStatus } from '../../types';

interface DoseSlotProps {
  medId: string;
  brandName: string;
  scheduledTime: string;
  status: DoseStatus | null;
  isPRN?: boolean;
  onLog: (status: DoseStatus) => void;
  onReset: () => void;
}

export default function DoseSlot({
  medId,
  brandName,
  scheduledTime,
  status,
  isPRN,
  onLog,
  onReset,
}: DoseSlotProps) {
  const skipLabel = isPRN ? 'Not needed today' : 'Skip';

  if (status === null) {
    return (
      <View style={styles.doseActions}>
        <TouchableOpacity
          style={[styles.doseButton, styles.doseTaken]}
          onPress={() => onLog('taken')}
          accessibilityLabel={`Mark ${brandName} ${scheduledTime} as taken`}
        >
          <Text style={styles.doseTakenText}>{'✓'} Taken</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.doseButton, styles.doseNotYet]}
          onPress={() => onLog('not_yet')}
          accessibilityLabel={`${brandName} ${scheduledTime} not yet taken`}
        >
          <Text style={styles.doseNotYetText}>Not Yet</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.doseButton, styles.doseSkipped]}
          onPress={() => onLog('skipped')}
          accessibilityLabel={`${skipLabel} for ${brandName} ${scheduledTime}`}
        >
          <Text style={styles.doseSkippedText}>{skipLabel}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const statusLabel =
    status === 'taken'
      ? `${'✓'} Taken`
      : status === 'not_yet'
      ? 'Not yet'
      : isPRN
      ? 'Not needed today'
      : 'Skipped today';

  return (
    <View style={styles.doseStatus}>
      <Text style={styles.doseStatusText}>{statusLabel}</Text>
      <TouchableOpacity onPress={onReset} accessibilityLabel="Change dose status">
        <Text style={styles.changeText}>Change</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  doseActions: { flexDirection: 'row', gap: SPACING.sm },
  doseButton: { flex: 1, paddingVertical: SPACING.md, borderRadius: BORDER_RADIUS.md, alignItems: 'center', minHeight: 44, justifyContent: 'center' },
  doseTaken: { backgroundColor: COLORS.light.accentSecondary + '30' },
  doseTakenText: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.semibold, color: '#2D8A4E' },
  doseNotYet: { backgroundColor: COLORS.light.bgSecondary },
  doseNotYetText: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textMuted },
  doseSkipped: { backgroundColor: COLORS.light.bgSecondary },
  doseSkippedText: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textMuted },
  doseStatus: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: SPACING.sm },
  doseStatusText: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.medium, color: COLORS.light.textPrimary },
  changeText: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.accentPrimary },
});
