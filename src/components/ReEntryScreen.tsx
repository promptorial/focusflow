import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../constants/theme';

interface ReEntryScreenProps {
  daysMissed: number;
  onStartFresh: () => void;
  onPickUpWhereLeftOff: () => void;
  onSimplify?: () => void;
}

export function ReEntryScreen({
  daysMissed,
  onStartFresh,
  onPickUpWhereLeftOff,
  onSimplify,
}: ReEntryScreenProps) {
  // 1-3 days: no mention of absence at all
  if (daysMissed <= 3) {
    return null;
  }

  // 4-14 days: gentle welcome back, two options
  if (daysMissed <= 14) {
    return (
      <View style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.emoji}>👋</Text>
          <Text style={styles.heading}>Hey.</Text>
          <Text style={styles.message}>
            No judgment. Want to start fresh{'\n'}or pick up where you left off?
          </Text>
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={onStartFresh}
              accessibilityLabel="Start fresh with a clean slate"
            >
              <Text style={styles.primaryButtonText}>Start Fresh</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={onPickUpWhereLeftOff}
              accessibilityLabel="Pick up where you left off"
            >
              <Text style={styles.secondaryButtonText}>Pick Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  // 14+ days: warm welcome, three options including simplify
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.emoji}>💜</Text>
        <Text style={styles.heading}>Good to see you.</Text>
        <Text style={styles.message}>
          Things change.{'\n'}Want to adjust your routine?
        </Text>
        <View style={styles.actionsVertical}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={onStartFresh}
            accessibilityLabel="Start fresh with new routines"
          >
            <Text style={styles.primaryButtonText}>Start Fresh</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={onPickUpWhereLeftOff}
            accessibilityLabel="Keep your current setup"
          >
            <Text style={styles.secondaryButtonText}>Keep My Setup</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.tertiaryButton}
            onPress={onSimplify ?? onStartFresh}
            accessibilityLabel="Simplify your routines to the essentials"
          >
            <Text style={styles.tertiaryButtonText}>Simplify</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.light.bgPrimary,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  content: {
    paddingHorizontal: SPACING.xl,
    alignItems: 'center',
    maxWidth: 360,
  },
  emoji: {
    fontSize: 56,
    marginBottom: SPACING.xl,
  },
  heading: {
    fontSize: 28,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.light.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  message: {
    fontSize: FONT_SIZES.default.h3,
    fontWeight: FONT_WEIGHTS.regular,
    color: COLORS.light.textSecondary,
    textAlign: 'center',
    lineHeight: 28,
    marginBottom: SPACING.xxl,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.md,
    width: '100%',
  },
  actionsVertical: {
    gap: SPACING.md,
    width: '100%',
  },
  primaryButton: {
    flex: 1,
    backgroundColor: COLORS.light.accentPrimary,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    minHeight: 56,
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: FONT_SIZES.default.body,
    fontWeight: FONT_WEIGHTS.semibold,
    color: '#FFFFFF',
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: COLORS.light.bgSecondary,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    minHeight: 56,
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: FONT_SIZES.default.body,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.textPrimary,
  },
  tertiaryButton: {
    backgroundColor: 'transparent',
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  tertiaryButtonText: {
    fontSize: FONT_SIZES.default.body,
    fontWeight: FONT_WEIGHTS.medium,
    color: COLORS.light.accentPrimary,
  },
});
