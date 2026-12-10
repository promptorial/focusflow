import { create } from 'zustand';
import type { AccessibilitySettings } from '../types';
import { DEFAULT_ACCESSIBILITY } from '../constants/theme';
import { getDatabase } from '../db/database';
import { reportStoreError } from '../services/errorReporting';

interface AccessibilityState extends AccessibilitySettings {
  loaded: boolean;

  loadSettings: () => void;
  updateSetting: <K extends keyof AccessibilitySettings>(
    key: K,
    value: AccessibilitySettings[K]
  ) => void;
  applyLowVisionPreset: () => void;
  applySensorySensitivePreset: () => void;
  applyDyslexiaPreset: () => void;
  applyMotorDifficultyPreset: () => void;
  resetToDefaults: () => void;
}

function saveToDb(settings: AccessibilitySettings): void {
  try {
    const db = getDatabase();
    db.runSync(
      `UPDATE accessibility_settings SET
        font_scale = ?, font_weight = ?, dyslexia_font = ?,
        line_spacing = ?, letter_spacing = ?, high_contrast = ?,
        color_blind_mode = ?, dark_mode = ?, reduce_transparency = ?,
        monochrome = ?, reduce_motion = ?, reduce_complexity = ?,
        haptic_feedback = ?, tap_target_size = ?, long_press_delay = ?,
        screen_reader_optimised = ?, timer_announcement_interval = ?,
        updated_at = datetime('now')
      WHERE id = 'default'`,
      [
        settings.fontScale,
        settings.fontWeight,
        settings.dyslexiaFont ? 1 : 0,
        settings.lineSpacing,
        settings.letterSpacing,
        settings.highContrast ? 1 : 0,
        settings.colorBlindMode,
        settings.darkMode,
        settings.reduceTransparency ? 1 : 0,
        settings.monochrome ? 1 : 0,
        settings.reduceMotion ? 1 : 0,
        settings.reduceComplexity ? 1 : 0,
        settings.hapticFeedback,
        settings.tapTargetSize,
        settings.longPressDelay,
        settings.screenReaderOptimised ? 1 : 0,
        settings.timerAnnouncementInterval,
      ]
    );
  } catch (error) {
    reportStoreError(error, 'accessibility', 'saveToDb');
  }
}

function applyAndSave(
  set: (partial: Partial<AccessibilityState>) => void,
  get: () => AccessibilityState,
  partial: Partial<AccessibilitySettings>
): void {
  set(partial);
  const state = get();
  const settings: AccessibilitySettings = {
    fontScale: state.fontScale,
    fontWeight: state.fontWeight,
    dyslexiaFont: state.dyslexiaFont,
    lineSpacing: state.lineSpacing,
    letterSpacing: state.letterSpacing,
    highContrast: state.highContrast,
    colorBlindMode: state.colorBlindMode,
    darkMode: state.darkMode,
    reduceTransparency: state.reduceTransparency,
    monochrome: state.monochrome,
    reduceMotion: state.reduceMotion,
    reduceComplexity: state.reduceComplexity,
    hapticFeedback: state.hapticFeedback,
    tapTargetSize: state.tapTargetSize,
    longPressDelay: state.longPressDelay,
    screenReaderOptimised: state.screenReaderOptimised,
    timerAnnouncementInterval: state.timerAnnouncementInterval,
  };
  saveToDb(settings);
}

export const useAccessibilityStore = create<AccessibilityState>((set, get) => ({
  ...DEFAULT_ACCESSIBILITY,
  loaded: false,

  loadSettings: () => {
    try {
      const db = getDatabase();
      const row = db.getFirstSync<Record<string, any>>(
        'SELECT * FROM accessibility_settings WHERE id = ?',
        ['default']
      );
      if (row) {
        set({
          fontScale: row.font_scale,
          fontWeight: row.font_weight,
          dyslexiaFont: row.dyslexia_font === 1,
          lineSpacing: row.line_spacing,
          letterSpacing: row.letter_spacing,
          highContrast: row.high_contrast === 1,
          colorBlindMode: row.color_blind_mode,
          darkMode: row.dark_mode,
          reduceTransparency: row.reduce_transparency === 1,
          monochrome: row.monochrome === 1,
          reduceMotion: row.reduce_motion === 1,
          reduceComplexity: row.reduce_complexity === 1,
          hapticFeedback: row.haptic_feedback,
          tapTargetSize: row.tap_target_size,
          longPressDelay: row.long_press_delay,
          screenReaderOptimised: row.screen_reader_optimised === 1,
          timerAnnouncementInterval: row.timer_announcement_interval,
          loaded: true,
        });
      } else {
        set({ loaded: true });
      }
    } catch (error) {
      reportStoreError(error, 'accessibility', 'loadSettings');
      set({ loaded: true });
    }
  },

  updateSetting: (key, value) => {
    applyAndSave(set, get, { [key]: value });
  },

  applyLowVisionPreset: () => {
    applyAndSave(set, get, {
      fontScale: 'extra_large',
      highContrast: true,
      tapTargetSize: 'extra_large',
    });
  },

  applySensorySensitivePreset: () => {
    applyAndSave(set, get, {
      monochrome: true,
      reduceMotion: true,
      reduceComplexity: true,
      hapticFeedback: 'off',
    });
  },

  applyDyslexiaPreset: () => {
    applyAndSave(set, get, {
      dyslexiaFont: true,
      lineSpacing: 'relaxed',
      letterSpacing: 'wide',
    });
  },

  applyMotorDifficultyPreset: () => {
    applyAndSave(set, get, {
      tapTargetSize: 'extra_large',
      longPressDelay: 800,
    });
  },

  resetToDefaults: () => {
    applyAndSave(set, get, { ...DEFAULT_ACCESSIBILITY });
  },
}));
