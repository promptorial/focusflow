// ============================================================
// Haptic Feedback Utility
// ============================================================
// Wraps expo-haptics with the user's accessibility preferences.
// Use these instead of calling Haptics directly.

import * as Haptics from 'expo-haptics';
import { useAccessibilityStore } from '../stores/useAccessibilityStore';

/**
 * Check whether haptic feedback is enabled in accessibility settings.
 */
function isHapticEnabled(): boolean {
  const setting = useAccessibilityStore.getState().hapticFeedback;
  return setting !== 'off';
}

/**
 * Light tap — for toggling options, selecting items.
 */
export function hapticLight(): void {
  if (!isHapticEnabled()) return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

/**
 * Medium tap — for completing steps, confirming actions.
 */
export function hapticMedium(): void {
  if (!isHapticEnabled()) return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}

/**
 * Heavy tap — for important completions (routine finished, dose logged).
 */
export function hapticHeavy(): void {
  if (!isHapticEnabled()) return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
}

/**
 * Success — for positive completion (routine done, task completed).
 */
export function hapticSuccess(): void {
  if (!isHapticEnabled()) return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}

/**
 * Warning — for skip actions, approaching end of medication window.
 */
export function hapticWarning(): void {
  if (!isHapticEnabled()) return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
}

/**
 * Error — for failed actions (not commonly used — prefer warning).
 */
export function hapticError(): void {
  if (!isHapticEnabled()) return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
}

/**
 * Selection tick — for scrolling through pickers, switching tabs.
 */
export function hapticSelection(): void {
  if (!isHapticEnabled()) return;
  Haptics.selectionAsync();
}
