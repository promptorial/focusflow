import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';
import { DayMode } from '../../types';

interface Props {
  currentMode: DayMode;
  onModeChange: (mode: DayMode) => void;
  showSchool?: boolean;
}

const MODE_CONFIG: Record<DayMode, { label: string; emoji: string }> = {
  weekday: { label: 'Weekday', emoji: '💼' },
  weekend: { label: 'Weekend', emoji: '☀️' },
  school: { label: 'School', emoji: '📚' },
  bad_brain_day: { label: 'Low Spoon', emoji: '🫂' },
};

export default function DayModeSwitcher({
  currentMode,
  onModeChange,
  showSchool = false,
}: Props) {
  const [showConfirm, setShowConfirm] = useState(false);

  const modes: DayMode[] = showSchool
    ? ['weekday', 'weekend', 'school', 'bad_brain_day']
    : ['weekday', 'weekend', 'bad_brain_day'];

  const handleSelect = (mode: DayMode) => {
    if (mode === 'bad_brain_day' && currentMode !== 'bad_brain_day') {
      setShowConfirm(true);
    } else {
      onModeChange(mode);
    }
  };

  const confirmBadBrainDay = () => {
    setShowConfirm(false);
    onModeChange('bad_brain_day');
  };

  return (
    <View style={styles.container}>
      <View style={styles.switcher}>
        {modes.map((mode) => {
          const config = MODE_CONFIG[mode];
          const isActive = currentMode === mode;
          return (
            <TouchableOpacity
              key={mode}
              style={[styles.segment, isActive && styles.segmentActive]}
              onPress={() => handleSelect(mode)}
              accessibilityLabel={`${config.label} mode`}
              accessibilityState={{ selected: isActive }}
            >
              <Text style={styles.segmentEmoji}>{config.emoji}</Text>
              <Text
                style={[
                  styles.segmentLabel,
                  isActive && styles.segmentLabelActive,
                ]}
              >
                {config.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Bad brain day confirmation */}
      <Modal visible={showConfirm} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalEmoji}>🫂</Text>
            <Text style={styles.modalTitle}>Low-spoon day?</Text>
            <Text style={styles.modalBody}>
              This will simplify everything to the minimum. Only your top 2
              routine steps will show, and non-essential notifications will be
              muted.
            </Text>
            <Text style={styles.modalReassure}>
              You can switch back anytime.
            </Text>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={confirmBadBrainDay}
                accessibilityLabel="Confirm low-spoon day mode"
              >
                <Text style={styles.confirmText}>Yes, simplify</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowConfirm(false)}
                accessibilityLabel="Cancel"
              >
                <Text style={styles.cancelText}>Not right now</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  switcher: {
    flexDirection: 'row',
    backgroundColor: COLORS.light.bgSecondary,
    borderRadius: BORDER_RADIUS.md,
    padding: 3,
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    gap: 4,
    minHeight: 40,
  },
  segmentActive: {
    backgroundColor: COLORS.light.cardBg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  segmentEmoji: {
    fontSize: 14,
  },
  segmentLabel: {
    fontSize: FONT_SIZES.default.caption,
    fontWeight: FONT_WEIGHTS.medium,
    color: COLORS.light.textMuted,
  },
  segmentLabelActive: {
    color: COLORS.light.textPrimary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  modalCard: {
    backgroundColor: COLORS.light.bgPrimary,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
  },
  modalEmoji: {
    fontSize: 40,
    marginBottom: SPACING.lg,
  },
  modalTitle: {
    fontSize: FONT_SIZES.default.h2,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.textPrimary,
    marginBottom: SPACING.md,
  },
  modalBody: {
    fontSize: FONT_SIZES.default.body,
    color: COLORS.light.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: SPACING.sm,
  },
  modalReassure: {
    fontSize: FONT_SIZES.default.bodySmall,
    color: COLORS.light.textMuted,
    marginBottom: SPACING.xl,
  },
  modalActions: {
    width: '100%',
    gap: SPACING.md,
  },
  confirmButton: {
    backgroundColor: COLORS.light.emotionalCalm + '40',
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    minHeight: 52,
    justifyContent: 'center',
  },
  confirmText: {
    fontSize: FONT_SIZES.default.body,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.textPrimary,
  },
  cancelButton: {
    paddingVertical: SPACING.md,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  cancelText: {
    fontSize: FONT_SIZES.default.body,
    color: COLORS.light.textMuted,
  },
});
