import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LAST_OPEN_KEY = '@adhd_tracker_last_open';

export function useLastOpenDate() {
  const [daysSinceLastOpen, setDaysSinceLastOpen] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const stored = await AsyncStorage.getItem(LAST_OPEN_KEY);
        if (stored) {
          const lastDate = new Date(stored);
          const now = new Date();
          const diffMs = now.getTime() - lastDate.getTime();
          const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
          setDaysSinceLastOpen(diffDays);
        } else {
          // First ever open
          setDaysSinceLastOpen(0);
        }
      } catch {
        setDaysSinceLastOpen(0);
      } finally {
        setIsLoaded(true);
      }
    };
    load();
  }, []);

  const updateLastOpen = useCallback(async () => {
    try {
      await AsyncStorage.setItem(LAST_OPEN_KEY, new Date().toISOString());
      setDaysSinceLastOpen(0);
    } catch {
      // Silently fail — not critical
    }
  }, []);

  return { daysSinceLastOpen, updateLastOpen, isLoaded };
}
