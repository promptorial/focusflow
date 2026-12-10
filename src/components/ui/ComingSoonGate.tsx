import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';

interface ComingSoonGateProps {
  /** Feature name shown to the user */
  featureName: string;
  /** Short description of what this feature will do */
  description: string;
  /** Emoji icon */
  emoji?: string;
}

/**
 * Overlay for features that are designed but not yet connected to a backend.
 * Shows a friendly "coming soon" message instead of broken functionality.
 * Remove this gate once the backend for each feature is live.
 */
export default function ComingSoonGate({
  featureName,
  description,
  emoji = '🚀',
}: ComingSoonGateProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.title}>{featureName}</Text>
      <Text style={styles.description}>{description}</Text>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>Coming Soon</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
    backgroundColor: COLORS.light.bgPrimary,
  },
  emoji: {
    fontSize: 48,
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: FONT_SIZES.default.h2,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.textPrimary,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  description: {
    fontSize: FONT_SIZES.default.body,
    color: COLORS.light.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: SPACING.xl,
    maxWidth: 300,
  },
  badge: {
    backgroundColor: COLORS.light.accentPrimary + '15',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.full,
  },
  badgeText: {
    fontSize: FONT_SIZES.default.bodySmall,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.accentPrimary,
  },
});
