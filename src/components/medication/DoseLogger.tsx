import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Medication, MedicationLog, DoseStatus } from '../../types';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Badge from '../ui/Badge';

interface DoseLoggerProps {
  medication: Medication;
  todayLog: MedicationLog | null;
  onLog: (status: DoseStatus) => void;
}

export default function DoseLogger({
  medication,
  todayLog,
  onLog,
}: DoseLoggerProps) {
  const statusLabel = todayLog
    ? todayLog.status === 'taken'
      ? 'Taken'
      : todayLog.status === 'skipped'
        ? 'Skipped today'
        : 'Not yet'
    : null;

  const statusVariant = todayLog
    ? todayLog.status === 'taken'
      ? 'success' as const
      : 'muted' as const
    : undefined;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.medName}>{medication.name}</Text>
          <Text style={styles.medDetails}>
            {medication.dosageMg}mg · {medication.scheduledTime}
          </Text>
        </View>
        {todayLog && statusLabel && statusVariant && (
          <Badge label={statusLabel} variant={statusVariant} />
        )}
      </View>

      {todayLog?.status === 'taken' ? (
        <Text style={styles.takenMessage}>
          Logged{todayLog.takenAt ? ` at ${todayLog.takenAt.slice(11, 16)}` : ''}
        </Text>
      ) : (
        <View style={styles.actions}>
          <Button
            title="Taken"
            onPress={() => onLog('taken')}
            variant="primary"
            size="md"
            accessibilityLabel={`Mark ${medication.name} as taken`}
          />
          <Button
            title="Not yet"
            onPress={() => onLog('not_yet')}
            variant="secondary"
            size="md"
            accessibilityLabel={`Mark ${medication.name} as not yet taken`}
          />
          <Button
            title="Skip"
            onPress={() => onLog('skipped')}
            variant="ghost"
            size="md"
            accessibilityLabel={`Skip ${medication.name} today`}
          />
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  medName: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.light.textPrimary,
  },
  medDetails: {
    fontSize: 14,
    color: COLORS.light.textSecondary,
    marginTop: 2,
  },
  takenMessage: {
    fontSize: 14,
    color: '#2D8A4E',
    marginTop: SPACING.md,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.lg,
  },
});
