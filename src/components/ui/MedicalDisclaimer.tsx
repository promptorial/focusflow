import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';

interface MedicalDisclaimerProps {
  /** 'compact' for inline use, 'full' for onboarding/settings */
  variant?: 'compact' | 'full';
}

/**
 * Medical disclaimer required for health-related apps.
 * Apple and Google both require this for apps that track medication
 * or mental health data.
 */
export default function MedicalDisclaimer({ variant = 'compact' }: MedicalDisclaimerProps) {
  if (variant === 'compact') {
    return (
      <View style={styles.compactContainer} accessibilityRole="text">
        <Text style={styles.compactText}>
          ⚕️ FocusFlow is not medical advice. It's a personal tool to help you
          track habits and patterns. Always consult your doctor about medication
          changes.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.fullContainer} accessibilityRole="text">
      <Text style={styles.fullTitle}>Important Health Information</Text>
      <Text style={styles.fullText}>
        FocusFlow is designed to help you track daily habits, medication
        schedules, and emotional patterns. It is not a medical device and does
        not provide medical advice, diagnosis, or treatment.
      </Text>
      <Text style={styles.fullText}>
        The medication tracking features, including pharmacokinetic curves and
        effectiveness ratings, are approximations based on published averages.
        Individual responses to medication vary significantly.
      </Text>
      <Text style={styles.fullText}>
        Always consult your healthcare provider before making changes to your
        medication regimen. If you are in crisis, please contact emergency
        services or a crisis helpline immediately.
      </Text>
      <Text style={styles.fullText}>
        Your data stays on your device and is never shared without your
        explicit consent.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  compactContainer: {
    backgroundColor: COLORS.light.emotionalCalm + '20',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginVertical: SPACING.md,
  },
  compactText: {
    fontSize: FONT_SIZES.default.caption,
    color: COLORS.light.textSecondary,
    lineHeight: 18,
  },
  fullContainer: {
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  fullTitle: {
    fontSize: FONT_SIZES.default.h3,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.textPrimary,
    marginBottom: SPACING.sm,
  },
  fullText: {
    fontSize: FONT_SIZES.default.bodySmall,
    color: COLORS.light.textSecondary,
    lineHeight: 22,
  },
});
