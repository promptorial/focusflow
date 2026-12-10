import { View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { router } from 'expo-router';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, BORDER_RADIUS } from '../../constants/theme';

interface PremiumGateProps {
  feature: string;
  visible: boolean;
  onClose: () => void;
}

const FEATURE_DESCRIPTIONS: Record<string, { title: string; description: string }> = {
  'meds.pharmacokinetic_curve': {
    title: 'Medication Curves',
    description: 'See when your medication kicks in, peaks, and wears off with interactive visual curves.',
  },
  'meds.doctor_report': {
    title: 'Doctor Reports',
    description: 'Generate PDF reports with your medication and symptom history to share with your doctor.',
  },
  'timer.estimation_trainer': {
    title: 'Estimation Trainer',
    description: 'Build your time-perception skills by comparing your estimates to reality.',
  },
  'timer.departure_calc': {
    title: 'Departure Calculator',
    description: 'Never be late again. Work backward from your appointment to know when to leave.',
  },
  'emotion.mood_med_correlation': {
    title: 'Mood Patterns',
    description: 'Discover how your emotions connect to your medication timing.',
  },
  'insights.weekly': {
    title: 'Weekly Insights',
    description: 'See your patterns over time with gentle, shame-free weekly summaries.',
  },
  'unstuck.break_down': {
    title: 'Task Breakdown',
    description: 'Break overwhelming tasks into tiny, startable pieces with guided support.',
  },
};

export function PremiumGate({ feature, visible, onClose }: PremiumGateProps) {
  const info = FEATURE_DESCRIPTIONS[feature] || {
    title: 'Premium Feature',
    description: 'This feature is part of FocusFlow Premium.',
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.emoji}>✨</Text>
          <Text style={styles.title}>{info.title}</Text>
          <Text style={styles.description}>{info.description}</Text>

          <TouchableOpacity
            style={styles.upgradeButton}
            onPress={() => {
              onClose();
              router.push('/settings/premium');
            }}
            accessibilityLabel="See Premium plans"
          >
            <Text style={styles.upgradeText}>See Premium Plans</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
            accessibilityLabel="Maybe later"
          >
            <Text style={styles.closeText}>Maybe later</Text>
          </TouchableOpacity>

          <Text style={styles.note}>
            7-day free trial {'•'} Cancel anytime
          </Text>
        </View>
      </View>
    </Modal>
  );
}
const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  card: {
    backgroundColor: COLORS.light.bgPrimary,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xxl,
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
  },
  emoji: { fontSize: 48, marginBottom: SPACING.lg },
  title: {
    fontSize: FONT_SIZES.default.h2,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.light.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  description: {
    fontSize: FONT_SIZES.default.body,
    color: COLORS.light.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: SPACING.xl,
  },
  upgradeButton: {
    backgroundColor: COLORS.light.accentPrimary,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.md + 2,
    paddingHorizontal: SPACING.xxl,
    width: '100%',
    alignItems: 'center',
    marginBottom: SPACING.md,
    minHeight: 48,
    justifyContent: 'center',
  },
  upgradeText: {
    fontSize: FONT_SIZES.default.body,
    fontWeight: FONT_WEIGHTS.semibold,
    color: '#FFFFFF',
  },
  closeButton: {
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  closeText: {
    fontSize: FONT_SIZES.default.body,
    color: COLORS.light.textMuted,
  },
  note: {
    fontSize: FONT_SIZES.default.caption,
    color: COLORS.light.textMuted,
  },
});
