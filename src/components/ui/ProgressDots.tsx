import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS, SPACING } from '../../constants/theme';

interface ProgressDotsProps {
  total: number;
  completed: number;
  skipped: number;
  activeIndex: number;
}

export default function ProgressDots({
  total,
  completed,
  skipped,
  activeIndex,
}: ProgressDotsProps) {
  const dots = Array.from({ length: total }, (_, i) => {
    if (i < completed) return 'completed';
    if (i === activeIndex) return 'active';
    if (i < completed + skipped) return 'skipped';
    return 'pending';
  });

  return (
    <View style={styles.container} accessibilityLabel={`Progress: ${completed} of ${total} steps done`}>
      {dots.map((status, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            status === 'completed' && styles.dotCompleted,
            status === 'active' && styles.dotActive,
            status === 'skipped' && styles.dotSkipped,
            status === 'pending' && styles.dotPending,
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  dotCompleted: {
    backgroundColor: COLORS.light.accentSecondary,
  },
  dotActive: {
    backgroundColor: COLORS.light.accentPrimary,
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  dotSkipped: {
    backgroundColor: COLORS.light.textMuted,
  },
  dotPending: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: COLORS.light.border,
  },
});
