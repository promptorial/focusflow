// ============================================================
// Re-Entry Service — Absence detection and warm welcome-back
// ============================================================

import AsyncStorage from '@react-native-async-storage/async-storage';

const LAST_OPEN_KEY = '@adhd_tracker_last_open';

export type ReentryType = 'none' | 'short' | 'long';

export interface ReentryInfo {
  show: boolean;
  type: ReentryType;
  daysMissed: number;
}

export async function getLastOpenDate(): Promise<Date | null> {
  try {
    const value = await AsyncStorage.getItem(LAST_OPEN_KEY);
    if (!value) return null;
    const date = new Date(value);
    return isNaN(date.getTime()) ? null : date;
  } catch {
    return null;
  }
}

export async function setLastOpenDate(): Promise<void> {
  try {
    await AsyncStorage.setItem(LAST_OPEN_KEY, new Date().toISOString());
  } catch {
    // Silent fail — not critical
  }
}

export async function getDaysSinceLastOpen(): Promise<number> {
  const lastOpen = await getLastOpenDate();
  if (!lastOpen) return 0; // First ever open

  const now = new Date();
  const diffMs = now.getTime() - lastOpen.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  return Math.max(0, diffDays);
}

export function getReentryType(daysMissed: number): ReentryType {
  if (daysMissed <= 3) return 'none';    // No re-entry screen, act normal
  if (daysMissed <= 14) return 'short';  // Gentle welcome back
  return 'long';                          // Offer to simplify
}

export async function shouldShowReentry(): Promise<ReentryInfo> {
  const daysMissed = await getDaysSinceLastOpen();
  const type = getReentryType(daysMissed);

  return {
    show: type !== 'none',
    type,
    daysMissed,
  };
}
