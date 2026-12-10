import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ONBOARDING_COMPLETE_KEY = '@adhd_tracker_onboarding_complete';
const SELECTED_FOCUS_KEY = '@adhd_tracker_selected_focus';

export function useOnboarding() {
  const [isOnboardingComplete, setIsOnboardingComplete] = useState<boolean | null>(null);
  const [selectedFocus, setSelectedFocus] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [complete, focus] = await Promise.all([
          AsyncStorage.getItem(ONBOARDING_COMPLETE_KEY),
          AsyncStorage.getItem(SELECTED_FOCUS_KEY),
        ]);
        setIsOnboardingComplete(complete === 'true');
        setSelectedFocus(focus);
      } catch {
        setIsOnboardingComplete(false);
        setSelectedFocus(null);
      }
    };
    load();
  }, []);

  const completeOnboarding = useCallback(async (focus: string) => {
    try {
      await Promise.all([
        AsyncStorage.setItem(ONBOARDING_COMPLETE_KEY, 'true'),
        AsyncStorage.setItem(SELECTED_FOCUS_KEY, focus),
      ]);
      setIsOnboardingComplete(true);
      setSelectedFocus(focus);
    } catch {
      // Silently fail — app still works without persisted onboarding state
    }
  }, []);

  const skipOnboarding = useCallback(async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_COMPLETE_KEY, 'true');
      setIsOnboardingComplete(true);
    } catch {
      // Silently fail
    }
  }, []);

  return { isOnboardingComplete, selectedFocus, completeOnboarding, skipOnboarding };
}
