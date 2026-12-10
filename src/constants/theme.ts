// ============================================================
// ADHD Daily Routine Tracker — Design Tokens
// ============================================================

import { AccessibilitySettings, FontScale, TapTargetSize } from '../types';

// -- Colour Palette --
export const COLORS = {
  light: {
    bgPrimary: '#FAF8F5',
    bgSecondary: '#F0EDE8',
    accentPrimary: '#6C63FF',
    accentSecondary: '#A8D8B9',
    accentWarm: '#F4A261',
    textPrimary: '#2D2D3A',
    textSecondary: '#6B7280',
    textMuted: '#9CA3AF',
    emotionalCalm: '#B4C7E7',
    emotionalAlert: '#F9C74F',
    surfaceTimer: '#E8E0F0',
    border: '#E5E7EB',
    cardBg: '#FFFFFF',
  },
  dark: {
    bgPrimary: '#1A1A2E',
    bgSecondary: '#16213E',
    accentPrimary: '#7C73FF',
    accentSecondary: '#7BC89E',
    accentWarm: '#F4A261',
    textPrimary: '#E8E8F0',
    textSecondary: '#9CA3AF',
    textMuted: '#6B7280',
    emotionalCalm: '#4A5B7A',
    emotionalAlert: '#D4A843',
    surfaceTimer: '#2A2040',
    border: '#2D2D4A',
    cardBg: '#1E1E36',
  },
  highContrast: {
    bgPrimary: '#FFFFFF',
    bgSecondary: '#F0F0F0',
    accentPrimary: '#4A3AFF',
    accentSecondary: '#2D8A4E',
    accentWarm: '#CC8400',
    textPrimary: '#000000',
    textSecondary: '#333333',
    textMuted: '#555555',
    emotionalCalm: '#6A8FC0',
    emotionalAlert: '#CC8400',
    surfaceTimer: '#D0C0E8',
    border: '#000000',
    cardBg: '#FFFFFF',
  },
};

// -- Typography --
export const FONT_SIZES = {
  default: {
    h1: 28,
    h2: 22,
    h3: 18,
    body: 16,
    bodySmall: 14,
    caption: 12,
    button: 16,
    timer: 48,
  },
  large: {
    h1: 32,
    h2: 26,
    h3: 22,
    body: 20,
    bodySmall: 18,
    caption: 16,
    button: 20,
    timer: 52,
  },
  extra_large: {
    h1: 36,
    h2: 30,
    h3: 26,
    body: 24,
    bodySmall: 22,
    caption: 20,
    button: 24,
    timer: 56,
  },
};

export const LINE_HEIGHTS = {
  default: { h1: 36, h2: 30, h3: 26, body: 24, bodySmall: 20, caption: 16 },
  large: { h1: 42, h2: 36, h3: 32, body: 30, bodySmall: 26, caption: 22 },
  extra_large: { h1: 48, h2: 42, h3: 38, body: 36, bodySmall: 32, caption: 28 },
};

export const FONT_WEIGHTS = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

export const LETTER_SPACING_VALUES = {
  normal: 0,
  wide: 0.5,
  extra_wide: 1,
};

export const LINE_SPACING_EXTRA = {
  normal: 0,
  relaxed: 4,
  wide: 8,
};

// -- Spacing --
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

// -- Tap Targets --
export const TAP_TARGET_SIZES: Record<TapTargetSize, number> = {
  normal: 44,
  large: 56,
  extra_large: 64,
};

// -- Emotion Icons --
export const EMOTION_CONFIG: Record<string, { emoji: string; label: string; color: string }> = {
  calm: { emoji: '😌', label: 'Calm', color: '#B4C7E7' },
  anxious: { emoji: '😰', label: 'Anxious', color: '#F9C74F' },
  frustrated: { emoji: '😤', label: 'Frustrated', color: '#F4845F' },
  sad: { emoji: '😢', label: 'Sad', color: '#90A4D4' },
  overwhelmed: { emoji: '🤯', label: 'Overwhelmed', color: '#E76F51' },
  rejected: { emoji: '💔', label: 'Rejected', color: '#D4738A' },
  restless: { emoji: '⚡', label: 'Restless', color: '#F9C74F' },
  foggy: { emoji: '🌫️', label: 'Foggy', color: '#ADB5BD' },
  energized: { emoji: '🔥', label: 'Energized', color: '#06D6A0' },
  content: { emoji: '☺️', label: 'Content', color: '#A8D8B9' },
  dissociated: { emoji: '🫥', label: 'Dissociated', color: '#ADB5BD' },
  numb: { emoji: '😶', label: 'Numb', color: '#CED4DA' },
  triggered: { emoji: '😣', label: 'Triggered', color: '#E63946' },
  overstimulated: { emoji: '🔊', label: 'Overstimulated', color: '#F4845F' },
  irritable: { emoji: '😠', label: 'Irritable', color: '#E76F51' },
  guilty: { emoji: '😔', label: 'Guilty', color: '#90A4D4' },
  hopeful: { emoji: '🌱', label: 'Hopeful', color: '#06D6A0' },
  grateful: { emoji: '🙏', label: 'Grateful', color: '#A8D8B9' },
  bored: { emoji: '🥱', label: 'Bored', color: '#ADB5BD' },
};

// -- Default Routines --
export const DEFAULT_MORNING_STEPS = [
  { title: 'Wake up', estimatedMinutes: 2 },
  { title: 'Take medication', estimatedMinutes: 1 },
  { title: 'Hygiene', estimatedMinutes: 10 },
  { title: 'Breakfast', estimatedMinutes: 15 },
  { title: 'Out the door', estimatedMinutes: 5 },
];

export const DEFAULT_EVENING_STEPS = [
  { title: 'Wind down', estimatedMinutes: 10 },
  { title: 'Prep tomorrow', estimatedMinutes: 5 },
  { title: 'Hygiene', estimatedMinutes: 10 },
  { title: 'Screen off', estimatedMinutes: 2 },
];

// -- Default Accessibility Settings --
export const DEFAULT_ACCESSIBILITY: AccessibilitySettings = {
  fontScale: 'default',
  fontWeight: 'regular',
  dyslexiaFont: false,
  lineSpacing: 'normal',
  letterSpacing: 'normal',
  highContrast: false,
  colorBlindMode: 'none',
  darkMode: 'system',
  reduceTransparency: false,
  monochrome: false,
  reduceMotion: false,
  reduceComplexity: false,
  hapticFeedback: 'on',
  tapTargetSize: 'normal',
  longPressDelay: 500,
  screenReaderOptimised: false,
  timerAnnouncementInterval: '30s',
};

// -- Notification Tiers --
export const NOTIFICATION_TIERS = {
  gentle: {
    sound: false,
    vibrate: false,
    priority: 'low' as const,
  },
  timeSensitive: {
    sound: true,
    vibrate: true,
    priority: 'high' as const,
  },
  alarm: {
    sound: true,
    vibrate: true,
    priority: 'max' as const,
    persistent: true,
  },
};
