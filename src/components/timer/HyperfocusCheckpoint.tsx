import { View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';

interface Props {
  elapsedMinutes: number;
  taskName: string | null;
  onContinue: () => void;
  onStop: () => void;
  visible: boolean;
}

function formatElapsed(minutes: number): string {
  if (minutes < 60) return `${minutes} minutes`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (m === 0) return `${h} hour${h > 1 ? 's' : ''}`;
  return `${h}h ${m}m`;
}

export default function HyperfocusCheckpoint({
  elapsedMinutes,
  taskName,
  onContinue,
  onStop,
  visible,
}: Props) {
  if (!visible) return null;

  return (
    <Modal transparent animationType="fade" visible={visible}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.emoji}>⏰</Text>

          <Text style={styles.heading}>Quick check-in</Text>

          <Text style={styles.body}>
            You've been at{' '}
            {taskName ? (
              <Text style={styles.taskHighlight}>{taskName}</Text>
            ) : (
              'this'
            )}{' '}
            for {formatElapsed(elapsedMinutes)}.
          </Text>

          <Text style={styles.question}>
            Want to keep going, or is there something else that needs you?
          </Text>

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.continueButton}
              onPress={onContinue}
              accessibilityLabel="Keep going with current task"
            >
              <Text style={styles.continueText}>Keep going</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.stopButton}
              onPress={onStop}
              accessibilityLabel="Take a break from current task"
            >
              <Text style={styles.stopText}>Take a break</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.reassurance}>
            Either choice is fine. This is a checkpoint, not a judgment.
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  card: {
    backgroundColor: COLORS.light.bgPrimary,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
  },
  emoji: {
    fontSize: 40,
    marginBottom: SPACING.lg,
  },
  heading: {
    fontSize: FONT_SIZES.default.h2,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.textPrimary,
    marginBottom: SPACING.md,
  },
  body: {
    fontSize: FONT_SIZES.default.body,
    color: COLORS.light.textPrimary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: SPACING.sm,
  },
  taskHighlight: {
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.accentPrimary,
  },
  question: {
    fontSize: FONT_SIZES.default.bodySmall,
    color: COLORS.light.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.xl,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.md,
    width: '100%',
    marginBottom: SPACING.lg,
  },
  continueButton: {
    flex: 1,
    backgroundColor: COLORS.light.accentPrimary,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    minHeight: 52,
    justifyContent: 'center',
  },
  continueText: {
    fontSize: FONT_SIZES.default.body,
    fontWeight: FONT_WEIGHTS.semibold,
    color: '#FFFFFF',
  },
  stopButton: {
    flex: 1,
    backgroundColor: COLORS.light.accentWarm + '20',
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    minHeight: 52,
    justifyContent: 'center',
  },
  stopText: {
    fontSize: FONT_SIZES.default.body,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.accentWarm,
  },
  reassurance: {
    fontSize: FONT_SIZES.default.caption,
    color: COLORS.light.textMuted,
    textAlign: 'center',
  },
});
