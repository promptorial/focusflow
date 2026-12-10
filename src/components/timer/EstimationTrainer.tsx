import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';

type Phase = 'estimate' | 'timing' | 'result';

const PRESETS = [5, 10, 15, 25, 45, 60];

function formatMinSec(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

interface Props {
  onComplete: (estimatedMinutes: number, actualMinutes: number) => void;
}

export default function EstimationTrainer({ onComplete }: Props) {
  const [phase, setPhase] = useState<Phase>('estimate');
  const [taskName, setTaskName] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (phase === 'timing') {
      intervalRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [phase]);

  const handleStart = () => {
    if (estimatedMinutes === null) return;
    setElapsedSeconds(0);
    setPhase('timing');
  };

  const handleDone = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setPhase('result');
    if (estimatedMinutes !== null) {
      onComplete(estimatedMinutes, Math.round(elapsedSeconds / 60));
    }
  };

  const handleReset = () => {
    setPhase('estimate');
    setTaskName('');
    setEstimatedMinutes(null);
    setElapsedSeconds(0);
  };

  const actualMinutes = Math.round(elapsedSeconds / 60);
  const difference = estimatedMinutes !== null ? actualMinutes - estimatedMinutes : 0;

  if (phase === 'estimate') {
    return (
      <View style={styles.container}>
        <Text style={styles.heading}>Estimation Trainer</Text>
        <Text style={styles.description}>
          Predict how long something takes, then find out. Over time, your internal clock gets better.
        </Text>

        <TextInput
          style={styles.taskInput}
          placeholder="What are you about to do?"
          placeholderTextColor={COLORS.light.textMuted}
          value={taskName}
          onChangeText={setTaskName}
          accessibilityLabel="Task name for estimation"
        />

        <Text style={styles.questionLabel}>How long will it take?</Text>
        <View style={styles.presetRow}>
          {PRESETS.map((min) => (
            <TouchableOpacity
              key={min}
              style={[
                styles.presetButton,
                estimatedMinutes === min && styles.presetSelected,
              ]}
              onPress={() => setEstimatedMinutes(min)}
              accessibilityLabel={`${min} minutes`}
              accessibilityState={{ selected: estimatedMinutes === min }}
            >
              <Text
                style={[
                  styles.presetText,
                  estimatedMinutes === min && styles.presetTextSelected,
                ]}
              >
                {min}m
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={[
            styles.startButton,
            estimatedMinutes === null && styles.startButtonDisabled,
          ]}
          onPress={handleStart}
          disabled={estimatedMinutes === null}
          accessibilityLabel="Start timing"
        >
          <Text style={styles.startButtonText}>Start Timing</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (phase === 'timing') {
    const estimateSeconds = (estimatedMinutes ?? 0) * 60;
    const isOver = elapsedSeconds > estimateSeconds;

    return (
      <View style={styles.container}>
        {taskName ? (
          <Text style={styles.taskLabel}>{taskName}</Text>
        ) : null}

        <Text
          style={[styles.timerDisplay, isOver && styles.timerOver]}
          accessibilityLabel={`Elapsed time: ${formatMinSec(elapsedSeconds)}`}
        >
          {formatMinSec(elapsedSeconds)}
        </Text>

        <Text style={styles.estimateReminder}>
          You estimated: {estimatedMinutes} min
        </Text>

        {isOver && (
          <Text style={styles.overNote}>
            Past your estimate — no judgment, just data.
          </Text>
        )}

        <TouchableOpacity
          style={styles.doneButton}
          onPress={handleDone}
          accessibilityLabel="Mark task as done"
        >
          <Text style={styles.doneButtonText}>Done</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Result phase
  return (
    <View style={styles.container}>
      <Text style={styles.resultHeading}>How'd it go?</Text>

      <View style={styles.comparisonRow}>
        <View style={styles.comparisonItem}>
          <Text style={styles.comparisonLabel}>Estimated</Text>
          <Text style={styles.comparisonValue}>{estimatedMinutes} min</Text>
        </View>
        <View style={styles.comparisonDivider} />
        <View style={styles.comparisonItem}>
          <Text style={styles.comparisonLabel}>Actual</Text>
          <Text style={styles.comparisonValue}>{actualMinutes} min</Text>
        </View>
        <View style={styles.comparisonDivider} />
        <View style={styles.comparisonItem}>
          <Text style={styles.comparisonLabel}>Difference</Text>
          <Text
            style={[
              styles.comparisonValue,
              { color: difference === 0 ? COLORS.light.accentSecondary : COLORS.light.accentWarm },
            ]}
          >
            {difference > 0 ? '+' : ''}
            {difference} min
          </Text>
        </View>
      </View>

      <Text style={styles.encouragement}>
        Getting better at seeing time is a real skill. Each estimate helps calibrate your internal clock.
      </Text>

      <TouchableOpacity
        style={styles.resetButton}
        onPress={handleReset}
        accessibilityLabel="Try another estimation"
      >
        <Text style={styles.resetButtonText}>Try Another</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.light.cardBg,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  heading: {
    fontSize: FONT_SIZES.default.h2,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.textPrimary,
    marginBottom: SPACING.sm,
  },
  description: {
    fontSize: FONT_SIZES.default.bodySmall,
    color: COLORS.light.textSecondary,
    marginBottom: SPACING.xl,
    lineHeight: 20,
  },
  taskInput: {
    borderWidth: 1,
    borderColor: COLORS.light.border,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.default.body,
    color: COLORS.light.textPrimary,
    marginBottom: SPACING.lg,
    minHeight: 48,
  },
  questionLabel: {
    fontSize: FONT_SIZES.default.body,
    fontWeight: FONT_WEIGHTS.medium,
    color: COLORS.light.textPrimary,
    marginBottom: SPACING.md,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  presetButton: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.light.bgSecondary,
    minHeight: 44,
    minWidth: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetSelected: {
    backgroundColor: COLORS.light.accentPrimary + '20',
    borderWidth: 1,
    borderColor: COLORS.light.accentPrimary,
  },
  presetText: {
    fontSize: FONT_SIZES.default.body,
    fontWeight: FONT_WEIGHTS.medium,
    color: COLORS.light.textSecondary,
  },
  presetTextSelected: {
    color: COLORS.light.accentPrimary,
  },
  startButton: {
    backgroundColor: COLORS.light.accentPrimary,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    minHeight: 52,
    justifyContent: 'center',
  },
  startButtonDisabled: {
    backgroundColor: COLORS.light.bgSecondary,
  },
  startButtonText: {
    fontSize: FONT_SIZES.default.h3,
    fontWeight: FONT_WEIGHTS.semibold,
    color: '#FFFFFF',
  },
  taskLabel: {
    fontSize: FONT_SIZES.default.body,
    color: COLORS.light.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  timerDisplay: {
    fontSize: FONT_SIZES.default.timer,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.light.textPrimary,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
    marginBottom: SPACING.md,
  },
  timerOver: {
    color: COLORS.light.accentWarm,
  },
  estimateReminder: {
    fontSize: FONT_SIZES.default.bodySmall,
    color: COLORS.light.textMuted,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  overNote: {
    fontSize: FONT_SIZES.default.bodySmall,
    color: COLORS.light.accentWarm,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  doneButton: {
    backgroundColor: COLORS.light.accentSecondary + '30',
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    minHeight: 52,
    justifyContent: 'center',
  },
  doneButtonText: {
    fontSize: FONT_SIZES.default.h3,
    fontWeight: FONT_WEIGHTS.semibold,
    color: '#2D8A4E',
  },
  resultHeading: {
    fontSize: FONT_SIZES.default.h2,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  comparisonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: SPACING.xl,
  },
  comparisonItem: {
    alignItems: 'center',
    flex: 1,
  },
  comparisonDivider: {
    width: 1,
    backgroundColor: COLORS.light.border,
  },
  comparisonLabel: {
    fontSize: FONT_SIZES.default.caption,
    color: COLORS.light.textMuted,
    marginBottom: SPACING.xs,
  },
  comparisonValue: {
    fontSize: FONT_SIZES.default.h2,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.light.textPrimary,
  },
  encouragement: {
    fontSize: FONT_SIZES.default.bodySmall,
    color: COLORS.light.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.xl,
  },
  resetButton: {
    backgroundColor: COLORS.light.accentPrimary,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  resetButtonText: {
    fontSize: FONT_SIZES.default.body,
    fontWeight: FONT_WEIGHTS.semibold,
    color: '#FFFFFF',
  },
});
