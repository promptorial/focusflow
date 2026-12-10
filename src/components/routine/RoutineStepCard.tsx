import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { RoutineStep, StepStatus } from '../../types';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import Button from '../ui/Button';
import Card from '../ui/Card';

interface RoutineStepCardProps {
  step: RoutineStep;
  status: StepStatus;
  isActive: boolean;
  actualMinutes?: number | null;
  onStart: () => void;
  onComplete: () => void;
  onSkip: () => void;
  estimatedMinutes: number;
}

export default function RoutineStepCard({
  step,
  status,
  isActive,
  actualMinutes,
  onStart,
  onComplete,
  onSkip,
  estimatedMinutes,
}: RoutineStepCardProps) {
  const getCardStyle = () => {
    switch (status) {
      case 'completed':
        return styles.cardCompleted;
      case 'skipped':
        return styles.cardSkipped;
      case 'in_progress':
        return styles.cardActive;
      default:
        return styles.cardPending;
    }
  };

  return (
    <Card style={[styles.card, getCardStyle()]}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          {status === 'completed' && (
            <Text style={styles.checkmark} accessibilityLabel="Done">✓</Text>
          )}
          <Text
            style={[
              styles.title,
              status === 'completed' && styles.titleCompleted,
              status === 'skipped' && styles.titleSkipped,
            ]}
          >
            {step.title}
          </Text>
        </View>
        <Text style={styles.time}>
          {status === 'completed' && actualMinutes != null
            ? `${Math.round(actualMinutes)} min`
            : `~${estimatedMinutes} min`}
        </Text>
      </View>

      {status === 'completed' && (
        <Text style={styles.doneLabel}>Done</Text>
      )}

      {status === 'skipped' && (
        <Text style={styles.skippedLabel}>Skipped</Text>
      )}

      {status === 'pending' && (
        <View style={styles.actions}>
          <Button title="Start" onPress={onStart} variant="secondary" size="sm" />
          <Button title="Skip" onPress={onSkip} variant="ghost" size="sm" />
        </View>
      )}

      {status === 'in_progress' && isActive && (
        <View style={styles.actions}>
          <Button title="Done" onPress={onComplete} variant="primary" size="sm" />
          <Button title="Skip" onPress={onSkip} variant="ghost" size="sm" />
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: SPACING.md,
  },
  cardPending: {
    backgroundColor: COLORS.light.bgSecondary,
  },
  cardActive: {
    backgroundColor: COLORS.light.cardBg,
    borderWidth: 2,
    borderColor: COLORS.light.accentPrimary,
  },
  cardCompleted: {
    backgroundColor: COLORS.light.accentSecondary + '20',
  },
  cardSkipped: {
    backgroundColor: COLORS.light.bgSecondary,
    opacity: 0.7,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: SPACING.sm,
  },
  checkmark: {
    fontSize: 16,
    color: '#2D8A4E',
    fontWeight: '600',
  },
  title: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.light.textPrimary,
  },
  titleCompleted: {
    color: '#2D8A4E',
  },
  titleSkipped: {
    color: COLORS.light.textMuted,
  },
  time: {
    fontSize: 14,
    color: COLORS.light.textSecondary,
  },
  doneLabel: {
    fontSize: 13,
    color: '#2D8A4E',
    marginTop: SPACING.xs,
    fontWeight: '500',
  },
  skippedLabel: {
    fontSize: 13,
    color: COLORS.light.textMuted,
    marginTop: SPACING.xs,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
});
