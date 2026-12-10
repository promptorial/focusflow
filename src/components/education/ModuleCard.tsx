import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';
import { EducationModule, EducationStatus } from '../../types';

interface ModuleCardProps {
  module: EducationModule;
  status: EducationStatus;
  onPress: () => void;
}

export default function ModuleCard({ module, status, onPress }: ModuleCardProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      accessibilityLabel={`${module.title}. ${module.description}. ${
        status === 'completed' ? 'Completed' : status === 'in_progress' ? 'In progress' : 'Not started'
      }`}
      accessibilityRole="button"
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={2}>
            {module.title}
          </Text>
          {status === 'completed' && (
            <Text style={styles.checkmark} accessibilityLabel="Completed">
              ✓
            </Text>
          )}
          {status === 'in_progress' && (
            <View
              style={styles.progressDot}
              accessibilityLabel="In progress"
            />
          )}
        </View>

        <Text style={styles.description} numberOfLines={2}>
          {module.description}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.duration}>
            {module.content.length} cards · ~{Math.max(2, module.content.length)} min
          </Text>
          {!module.isFree && (
            <View style={styles.premiumBadge}>
              <Text style={styles.premiumText}>Premium</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.light.cardBg,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    minHeight: 44,
  },
  content: {
    gap: SPACING.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: FONT_SIZES.default.h3,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.textPrimary,
    flex: 1,
    marginRight: SPACING.sm,
  },
  checkmark: {
    fontSize: 18,
    color: COLORS.light.accentSecondary,
    fontWeight: FONT_WEIGHTS.bold,
  },
  progressDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.light.accentPrimary,
  },
  description: {
    fontSize: FONT_SIZES.default.bodySmall,
    color: COLORS.light.textSecondary,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  duration: {
    fontSize: FONT_SIZES.default.caption,
    color: COLORS.light.textMuted,
  },
  premiumBadge: {
    backgroundColor: COLORS.light.bgSecondary,
    borderRadius: BORDER_RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
  },
  premiumText: {
    fontSize: FONT_SIZES.default.caption,
    color: COLORS.light.textMuted,
    fontWeight: FONT_WEIGHTS.medium,
  },
});
