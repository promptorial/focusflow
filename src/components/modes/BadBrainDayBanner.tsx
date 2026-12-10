import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';

interface Props {
  onExit: () => void;
}

export default function BadBrainDayBanner({ onExit }: Props) {
  return (
    <View
      style={styles.banner}
      accessibilityLabel="Low-spoon day mode is active. Routines are simplified."
    >
      <View style={styles.content}>
        <Text style={styles.emoji}>🫂</Text>
        <View style={styles.textContainer}>
          <Text style={styles.title}>Low-spoon day. That's okay.</Text>
          <Text style={styles.subtitle}>Here's the minimum.</Text>
        </View>
      </View>
      <TouchableOpacity
        style={styles.exitButton}
        onPress={onExit}
        accessibilityLabel="Exit simplified mode"
      >
        <Text style={styles.exitText}>Exit simplified mode</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: COLORS.light.emotionalCalm + '30',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  emoji: {
    fontSize: 28,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: FONT_SIZES.default.body,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.textPrimary,
  },
  subtitle: {
    fontSize: FONT_SIZES.default.bodySmall,
    color: COLORS.light.textSecondary,
    marginTop: 2,
  },
  exitButton: {
    alignSelf: 'flex-start',
    paddingVertical: SPACING.xs,
  },
  exitText: {
    fontSize: FONT_SIZES.default.caption,
    color: COLORS.light.textMuted,
    textDecorationLine: 'underline',
  },
});
