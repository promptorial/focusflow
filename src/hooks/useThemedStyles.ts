import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { useAccessibility } from '../context/AccessibilityContext';

type ColorPalette = ReturnType<typeof useAccessibility>['colors'];
type FontSizes = ReturnType<typeof useAccessibility>['fontSizes'];

interface ThemeContext {
  colors: ColorPalette;
  fontSizes: FontSizes;
  isDark: boolean;
}

/**
 * Creates a memoized StyleSheet that responds to the current theme.
 *
 * Usage:
 * ```
 * const styles = useThemedStyles((theme) => ({
 *   container: {
 *     backgroundColor: theme.colors.bgPrimary,
 *   },
 *   title: {
 *     color: theme.colors.textPrimary,
 *     fontSize: theme.fontSizes.h1,
 *   },
 * }));
 * ```
 *
 * This replaces the pattern of:
 * 1. Creating a static StyleSheet with COLORS.light.* at the bottom of the file
 * 2. Overriding with inline styles: style={[styles.container, { backgroundColor: colors.bgPrimary }]}
 *
 * With this hook, the StyleSheet is recreated when the theme changes,
 * so you only need: style={styles.container}
 */
export function useThemedStyles<T extends StyleSheet.NamedStyles<T>>(
  styleFactory: (theme: ThemeContext) => T,
): T {
  const { colors, fontSizes, isDark } = useAccessibility();

  return useMemo(
    () => StyleSheet.create(styleFactory({ colors, fontSizes, isDark })),
    [colors, fontSizes, isDark],
  );
}
