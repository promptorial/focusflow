import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DayMode } from '../types';

const STORAGE_KEY = '@day_mode_override';

function detectDayMode(): DayMode {
  const day = new Date().getDay();
  // 0 = Sunday, 6 = Saturday
  return day === 0 || day === 6 ? 'weekend' : 'weekday';
}

export function useDayMode() {
  const [manualOverride, setManualOverride] = useState<DayMode | null>(null);

  useEffect(() => {
    loadOverride();
  }, []);

  const loadOverride = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        // Only keep override if it was set today
        if (data.date === new Date().toDateString()) {
          setManualOverride(data.mode as DayMode);
        } else {
          await AsyncStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch {
      // Silently fail — use auto-detect
    }
  };

  const currentDayMode: DayMode = manualOverride ?? detectDayMode();

  const setDayMode = useCallback(async (mode: DayMode) => {
    const data = { mode, date: new Date().toDateString() };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setManualOverride(mode);
  }, []);

  const getRoutineForMode = useCallback(
    <T>(modeRoutines: Partial<Record<DayMode, T>>): T | undefined => {
      return modeRoutines[currentDayMode] ?? modeRoutines['weekday'];
    },
    [currentDayMode]
  );

  return {
    currentDayMode,
    setDayMode,
    getRoutineForMode,
  };
}
