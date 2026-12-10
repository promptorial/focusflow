import { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';

interface SkeletonLoaderProps {
  /** Number of card-shaped placeholders to show */
  lines?: number;
  /** Show a header-sized block at the top */
  showHeader?: boolean;
}

/**
 * Content-shaped loading placeholder that pulses.
 * Replaces generic ActivityIndicator spinners with something
 * that looks like the content that's coming.
 */
export default function SkeletonLoader({
  lines = 3,
  showHeader = true,
}: SkeletonLoaderProps) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <View style={styles.container} accessibilityLabel="Loading content">
      {showHeader && (
        <Animated.View style={[styles.headerBlock, { opacity }]} />
      )}
      {Array.from({ length: lines }).map((_, i) => (
        <Animated.View key={i} style={[styles.cardBlock, { opacity }]}>
          <Animated.View style={[styles.cardLine, styles.cardLineWide, { opacity }]} />
          <Animated.View style={[styles.cardLine, styles.cardLineNarrow, { opacity }]} />
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  headerBlock: {
    height: 32,
    width: '60%',
    backgroundColor: COLORS.light.bgSecondary,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.md,
  },
  cardBlock: {
    backgroundColor: COLORS.light.cardBg,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    gap: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  cardLine: {
    height: 14,
    backgroundColor: COLORS.light.bgSecondary,
    borderRadius: BORDER_RADIUS.sm,
  },
  cardLineWide: {
    width: '80%',
  },
  cardLineNarrow: {
    width: '50%',
  },
});
