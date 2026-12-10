import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Routine, RoutineStepLog, StepStatus } from '../../types';
import { COLORS, SPACING } from '../../constants/theme';
import RoutineStepCard from './RoutineStepCard';
import ProgressDots from '../ui/ProgressDots';

interface RoutineViewProps {
  routine: Routine;
  stepLogs: Record<string, RoutineStepLog>;
  activeStepId: string | null;
  onStartStep: (stepId: string) => void;
  onCompleteStep: (stepId: string) => void;
  onSkipStep: (stepId: string) => void;
}

export default function RoutineView({
  routine,
  stepLogs,
  activeStepId,
  onStartStep,
  onCompleteStep,
  onSkipStep,
}: RoutineViewProps) {
  const sortedSteps = [...routine.steps].sort((a, b) => a.sortOrder - b.sortOrder);
  const completed = sortedSteps.filter(
    (s) => stepLogs[s.id]?.status === 'completed'
  ).length;
  const skipped = sortedSteps.filter(
    (s) => stepLogs[s.id]?.status === 'skipped'
  ).length;
  const activeIndex = sortedSteps.findIndex((s) => s.id === activeStepId);
  const allDone = completed + skipped === sortedSteps.length && sortedSteps.length > 0;

  return (
    <View style={styles.container}>
      <Text style={styles.routineName}>{routine.name}</Text>

      <ProgressDots
        total={sortedSteps.length}
        completed={completed}
        skipped={skipped}
        activeIndex={activeIndex}
      />

      {allDone && (
        <View style={styles.completionBanner}>
          <Text style={styles.completionText}>
            You did {completed} {completed === 1 ? 'thing' : 'things'}. That counts.
          </Text>
        </View>
      )}

      <ScrollView style={styles.stepList} showsVerticalScrollIndicator={false}>
        {sortedSteps.map((step) => {
          const log = stepLogs[step.id];
          const status: StepStatus = log?.status || 'pending';

          return (
            <RoutineStepCard
              key={step.id}
              step={step}
              status={status}
              isActive={step.id === activeStepId}
              actualMinutes={log?.actualMinutes}
              onStart={() => onStartStep(step.id)}
              onComplete={() => onCompleteStep(step.id)}
              onSkip={() => onSkipStep(step.id)}
              estimatedMinutes={step.estimatedMinutes}
            />
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  routineName: {
    fontSize: 22,
    fontWeight: '600',
    color: COLORS.light.textPrimary,
    marginBottom: SPACING.sm,
  },
  stepList: {
    flex: 1,
    marginTop: SPACING.md,
  },
  completionBanner: {
    backgroundColor: COLORS.light.accentSecondary + '20',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: 12,
    marginTop: SPACING.sm,
    alignItems: 'center',
  },
  completionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D8A4E',
  },
});
