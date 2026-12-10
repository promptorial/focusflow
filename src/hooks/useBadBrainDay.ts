import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RoutineStep } from '../types';

const STORAGE_KEY = '@bad_brain_day';

interface BadBrainDayState {
  active: boolean;
  activatedAt: string | null;
}

export function useBadBrainDay() {
  const [isBadBrainDay, setIsBadBrainDay] = useState(false);

  useEffect(() => {
    loadState();
  }, []);

  const loadState = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const state: BadBrainDayState = JSON.parse(stored);
        // Auto-deactivate at midnight
        if (state.active && state.activatedAt) {
          const activatedDate = new Date(state.activatedAt).toDateString();
          const today = new Date().toDateString();
          if (activatedDate !== today) {
            // Different day — auto-deactivate
            await AsyncStorage.removeItem(STORAGE_KEY);
            setIsBadBrainDay(false);
            return;
          }
        }
        setIsBadBrainDay(state.active);
      }
    } catch {
      // Silently fail — default to not active
    }
  };

  const activateBadBrainDay = useCallback(async () => {
    const state: BadBrainDayState = {
      active: true,
      activatedAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    setIsBadBrainDay(true);
  }, []);

  const deactivateBadBrainDay = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setIsBadBrainDay(false);
  }, []);

  const getSimplifiedRoutine = useCallback(
    (fullSteps: RoutineStep[]): RoutineStep[] => {
      if (!isBadBrainDay) return fullSteps;
      // Return only the first 2 steps
      return fullSteps.slice(0, 2);
    },
    [isBadBrainDay]
  );

  return {
    isBadBrainDay,
    activateBadBrainDay,
    deactivateBadBrainDay,
    getSimplifiedRoutine,
  };
}
