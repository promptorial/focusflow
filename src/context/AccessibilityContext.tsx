import React, { createContext, useContext, useMemo } from 'react';
import { useAccessibilityStore } from '../stores/useAccessibilityStore';
import { COLORS, FONT_SIZES } from '../constants/theme';

interface AccessibilityValues {
  colors: typeof COLORS.light;
  fontSizes: typeof FONT_SIZES.default;
  fontFamily: string | undefined;
  reduceMotion: boolean;
  tapTargetMin: number;
  isDark: boolean;
}

const AccessibilityContext = createContext<AccessibilityValues>({
  colors: COLORS.light,
  fontSizes: FONT_SIZES.default,
  fontFamily: undefined,
  reduceMotion: false,
  tapTargetMin: 44,
  isDark: false,
});

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const highContrast = useAccessibilityStore((s) => s.highContrast);
  const darkMode = useAccessibilityStore((s) => s.darkMode);
  const fontScale = useAccessibilityStore((s) => s.fontScale);
  const dyslexiaFont = useAccessibilityStore((s) => s.dyslexiaFont);
  const tapTargetSize = useAccessibilityStore((s) => s.tapTargetSize);
  const reduceMotion = useAccessibilityStore((s) => s.reduceMotion);

  const value = useMemo((): AccessibilityValues => {
    // Determine color scheme
    let colors: typeof COLORS.light = COLORS.light;
    let isDark = false;
    if (highContrast) {
      colors = COLORS.highContrast;
    } else if (darkMode === 'dark') {
      colors = COLORS.dark;
      isDark = true;
    }

    // Determine font sizes
    let fontSizes: typeof FONT_SIZES.default = FONT_SIZES.default;
    if (fontScale === 'large') {
      fontSizes = FONT_SIZES.large;
    } else if (fontScale === 'extra_large') {
      fontSizes = FONT_SIZES.extra_large;
    }

    // Determine font family
    let fontFamily: string | undefined = undefined;
    if (dyslexiaFont) {
      fontFamily = 'OpenDyslexic';
    }

    // Determine tap target minimum
    let tapTargetMin = 44;
    if (tapTargetSize === 'large') tapTargetMin = 52;
    if (tapTargetSize === 'extra_large') tapTargetMin = 60;

    return {
      colors,
      fontSizes,
      fontFamily,
      reduceMotion: reduceMotion ?? false,
      tapTargetMin,
      isDark,
    };
  }, [highContrast, darkMode, fontScale, dyslexiaFont, tapTargetSize, reduceMotion]);

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  return useContext(AccessibilityContext);
}
