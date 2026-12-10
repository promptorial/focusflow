import { useState, useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import type { EventSubscription } from 'expo';

// Set default notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export function useNotifications() {
  const [permissionGranted, setPermissionGranted] = useState(false);
  const notificationListener = useRef<EventSubscription | null>(null);
  const responseListener = useRef<EventSubscription | null>(null);

  useEffect(() => {
    // Check existing permissions
    Notifications.getPermissionsAsync().then(({ status }) => {
      setPermissionGranted(status === 'granted');
    });

    // Listen for incoming notifications
    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      // Handle received notification (app in foreground)
      console.log('Notification received:', notification.request.content.title);
    });

    // Listen for notification responses (user tapped notification)
    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data;
      // Navigate based on notification type
      // data.type could be 'medication', 'routine', 'insight'
      console.log('Notification tapped:', data);
    });

    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, []);

  const requestPermission = async (): Promise<boolean> => {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      setPermissionGranted(false);
      return false;
    }

    setPermissionGranted(true);
    return true;
  };

  const scheduleMedicationReminder = async (
    medicationName: string,
    hour: number,
    minute: number,
    medicationId: string
  ): Promise<string | null> => {
    if (!permissionGranted) {
      const granted = await requestPermission();
      if (!granted) return null;
    }

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Morning meds?',
        body: `Time for ${medicationName}`,
        data: { type: 'medication', medicationId },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });

    return id;
  };

  const scheduleRoutineReminder = async (
    routineName: string,
    hour: number,
    minute: number,
    routineId: string
  ): Promise<string | null> => {
    if (!permissionGranted) {
      const granted = await requestPermission();
      if (!granted) return null;
    }

    const copy = routineName.toLowerCase().includes('morning')
      ? 'Your morning is ready.'
      : routineName.toLowerCase().includes('evening')
      ? 'Time to wind down.'
      : `${routineName} is waiting.`;

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: copy,
        data: { type: 'routine', routineId },
        sound: false, // Gentle tier by default
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });

    return id;
  };

  const scheduleEscalation = async (
    originalTitle: string,
    medicationId: string,
    delayMinutes: number
  ): Promise<string | null> => {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: `Hey — ${originalTitle.toLowerCase()} still waiting.`,
        data: { type: 'medication_escalation', medicationId },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: delayMinutes * 60,
        repeats: false,
      },
    });

    return id;
  };

  const scheduleWeeklyInsight = async (
    dayOfWeek: number, // 1 = Sunday, 2 = Monday, etc.
    hour: number,
    minute: number
  ): Promise<string | null> => {
    if (!permissionGranted) return null;

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Your weekly patterns are ready.',
        body: 'See what your data says about this week.',
        data: { type: 'weekly_insight' },
        sound: false,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday: dayOfWeek,
        hour,
        minute,
      },
    });

    return id;
  };

  const cancelReminder = async (notificationId: string) => {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  };

  const cancelAllReminders = async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
  };

  return {
    permissionGranted,
    requestPermission,
    scheduleMedicationReminder,
    scheduleRoutineReminder,
    scheduleEscalation,
    scheduleWeeklyInsight,
    cancelReminder,
    cancelAllReminders,
  };
}
