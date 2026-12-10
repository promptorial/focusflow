import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { TimerMode } from '../../types';
import { COLORS, SPACING } from '../../constants/theme';

interface VisualTimerProps {
  totalSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
  mode: TimerMode;
  size?: number;
  onComplete?: () => void;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export default function VisualTimer({
  totalSeconds,
  remainingSeconds,
  isRunning,
  mode,
  size,
}: VisualTimerProps) {
  const progress = totalSeconds > 0 ? remainingSeconds / totalSeconds : 1;
  const isWarning = remainingSeconds <= 60 && remainingSeconds > 0;
  const isOvertime = remainingSeconds <= 0;

  const SIZE = size ?? 200;
  const STROKE_WIDTH = 10;
  const RADIUS = (SIZE - STROKE_WIDTH) / 2;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);

  const ringColor = isOvertime
    ? COLORS.light.textMuted
    : isWarning
      ? COLORS.light.accentWarm
      : COLORS.light.accentPrimary;

  if (mode === 'linear-bar') {
    return (
      <View style={styles.container}>
        <Text
          style={[
            styles.timeDisplay,
            isWarning && styles.timeWarning,
            isOvertime && styles.timeOvertime,
          ]}
          accessibilityLabel={`${formatTime(Math.abs(remainingSeconds))} remaining`}
        >
          {isOvertime ? '+' : ''}{formatTime(Math.abs(remainingSeconds))}
        </Text>
        <View style={styles.barContainer}>
          <View
            style={[
              styles.barFill,
              {
                width: `${Math.max(0, progress * 100)}%`,
                backgroundColor: ringColor,
              },
            ]}
          />
        </View>
        {!isRunning && remainingSeconds > 0 && (
          <Text style={styles.pausedLabel}>Paused</Text>
        )}
      </View>
    );
  }

  // Default: shrinking-disk mode
  return (
    <View style={styles.container}>
      <View style={styles.circleContainer}>
        <Svg width={SIZE} height={SIZE}>
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke={COLORS.light.bgSecondary}
            strokeWidth={STROKE_WIDTH}
            fill="none"
          />
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke={ringColor}
            strokeWidth={STROKE_WIDTH}
            fill="none"
            strokeDasharray={`${CIRCUMFERENCE}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
          />
        </Svg>
        <View style={styles.timeOverlay}>
          <Text
            style={[
              styles.timeDisplay,
              isWarning && styles.timeWarning,
              isOvertime && styles.timeOvertime,
            ]}
            accessibilityLabel={`${formatTime(Math.abs(remainingSeconds))} remaining`}
          >
            {isOvertime ? '+' : ''}{formatTime(Math.abs(remainingSeconds))}
          </Text>
          {!isRunning && remainingSeconds > 0 && (
            <Text style={styles.pausedLabel}>Paused</Text>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  circleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeOverlay: {
    position: 'absolute',
    alignItems: 'center',
  },
  timeDisplay: {
    fontSize: 48,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    color: COLORS.light.textPrimary,
  },
  timeWarning: {
    color: COLORS.light.accentWarm,
  },
  timeOvertime: {
    color: COLORS.light.textMuted,
  },
  pausedLabel: {
    fontSize: 14,
    color: COLORS.light.textMuted,
    marginTop: 4,
  },
  barContainer: {
    width: '100%',
    height: 8,
    backgroundColor: COLORS.light.bgSecondary,
    borderRadius: 4,
    marginTop: SPACING.lg,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
});
