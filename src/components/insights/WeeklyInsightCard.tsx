import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';

interface Insight {
  id: string;
  type: string;
  title: string;
  description: string;
  actionable: string | boolean;
}

interface WeeklyInsightCardProps {
  insight: Insight;
}

const TYPE_CONFIG: Record<string, { emoji: string; color: string }> = {
  medication_timing: { emoji: '💊', color: COLORS.light.accentPrimary },
  routine_completion: { emoji: '☀️', color: COLORS.light.accentSecondary },
  emotion_pattern: { emoji: '💜', color: COLORS.light.emotionalCalm },
  best_day: { emoji: '⭐', color: COLORS.light.accentWarm },
  medication_effectiveness: { emoji: '📊', color: COLORS.light.accentPrimary },
  timer_usage: { emoji: '⏱', color: COLORS.light.surfaceTimer },
  keep_going: { emoji: '🌱', color: COLORS.light.accentSecondary },
};

export default function WeeklyInsightCard({ insight }: WeeklyInsightCardProps) {
  const config = TYPE_CONFIG[insight.type] || TYPE_CONFIG.keep_going;

  return (
    <View
      style={[styles.card, { borderLeftColor: config.color }]}
      accessibilityLabel={`${insight.title}: ${insight.description}`}
    >
      <View style={styles.header}>
        <Text style={styles.emoji}>{config.emoji}</Text>
        <Text style={styles.title}>{insight.title}</Text>
      </View>
      <Text style={styles.description}>{insight.description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.light.cardBg,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.sm,
  },
  emoji: {
    fontSize: 20,
  },
  title: {
    fontSize: FONT_SIZES.default.body,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.textPrimary,
    flex: 1,
  },
  description: {
    fontSize: FONT_SIZES.default.bodySmall,
    color: COLORS.light.textSecondary,
    lineHeight: 20,
    marginLeft: 32,
  },
});
