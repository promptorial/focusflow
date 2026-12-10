import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

const TRIAL_START_KEY = 'trial_start_date';
const TRIAL_DURATION_DAYS = 7;

export function useTrialReminder() {
  useEffect(() => {
    checkAndScheduleReminders();
  }, []);

  const startTrial = async () => {
    const now = new Date().toISOString();
    await AsyncStorage.setItem(TRIAL_START_KEY, now);
    await scheduleTrialReminders(new Date());
  };

  const scheduleTrialReminders = async (startDate: Date) => {
    const expiryDate = new Date(startDate);
    expiryDate.setDate(expiryDate.getDate() + TRIAL_DURATION_DAYS);

    // Reminder 3 days before expiry
    const threeDaysBefore = new Date(expiryDate);
    threeDaysBefore.setDate(threeDaysBefore.getDate() - 3);

    const secondsUntilThreeDays = Math.max(
      (threeDaysBefore.getTime() - Date.now()) / 1000,
      60
    );

    if (secondsUntilThreeDays > 60) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Your free trial ends in 3 days',
          body: 'No pressure. You can cancel anytime in Settings.',
          data: { type: 'trial_reminder' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: Math.round(secondsUntilThreeDays),
          repeats: false,
        },
      });
    }

    // Reminder 1 day before expiry
    const oneDayBefore = new Date(expiryDate);
    oneDayBefore.setDate(oneDayBefore.getDate() - 1);

    const secondsUntilOneDay = Math.max(
      (oneDayBefore.getTime() - Date.now()) / 1000,
      60
    );

    if (secondsUntilOneDay > 60) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Your free trial ends tomorrow',
          body: 'Keep Premium or cancel — either way, your free features stay.',
          data: { type: 'trial_reminder' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: Math.round(secondsUntilOneDay),
          repeats: false,
        },
      });
    }
  };

  const checkAndScheduleReminders = async () => {
    const startStr = await AsyncStorage.getItem(TRIAL_START_KEY);
    if (!startStr) return;
    // Reminders already scheduled on trial start
  };

  const getTrialDaysRemaining = async (): Promise<number | null> => {
    const startStr = await AsyncStorage.getItem(TRIAL_START_KEY);
    if (!startStr) return null;

    const startDate = new Date(startStr);
    const expiryDate = new Date(startDate);
    expiryDate.setDate(expiryDate.getDate() + TRIAL_DURATION_DAYS);

    const remaining = Math.ceil(
      (expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    return Math.max(remaining, 0);
  };

  return { startTrial, getTrialDaysRemaining };
}
