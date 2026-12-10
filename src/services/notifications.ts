// ============================================================
// Notification Service — Tiered ADHD-friendly alerts
// ============================================================

import * as Notifications from 'expo-notifications';

export type NotificationTier = 'gentle' | 'timeSensitive' | 'alarm';

interface ScheduleOptions {
  id: string;
  title: string;
  body: string;
  tier: NotificationTier;
  hour: number;
  minute: number;
  repeats?: boolean;
}

const TIER_CONFIG: Record<NotificationTier, Partial<Notifications.NotificationContentInput>> = {
  gentle: {
    sound: false,
    priority: Notifications.AndroidNotificationPriority.LOW,
  },
  timeSensitive: {
    sound: true,
    priority: Notifications.AndroidNotificationPriority.HIGH,
  },
  alarm: {
    sound: true,
    priority: Notifications.AndroidNotificationPriority.MAX,
    sticky: true,
  },
};

// -- Permissions --

export async function requestPermissions(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

// -- Scheduling --

async function scheduleNotification(options: ScheduleOptions): Promise<string> {
  const tierConfig = TIER_CONFIG[options.tier];

  const identifier = await Notifications.scheduleNotificationAsync({
    identifier: options.id,
    content: {
      title: options.title,
      body: options.body,
      ...tierConfig,
      data: { id: options.id, tier: options.tier },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: options.hour,
      minute: options.minute,
    },
  });

  return identifier;
}

export async function scheduleMedicationReminder(
  medicationId: string,
  time: string, // "HH:MM"
  name: string,
  tier: NotificationTier = 'timeSensitive'
): Promise<string> {
  const [hour, minute] = time.split(':').map(Number);

  const id = `med-${medicationId}`;
  const identifier = await scheduleNotification({
    id,
    title: 'Morning meds?',
    body: `${name} is waiting when you're ready.`,
    tier,
    hour,
    minute,
    repeats: true,
  });

  // Schedule escalation chain
  if (tier === 'gentle') {
    await scheduleEscalation(medicationId, name, time, 15, 'timeSensitive');
    await scheduleEscalation(medicationId, name, time, 30, 'alarm');
  } else if (tier === 'timeSensitive') {
    await scheduleEscalation(medicationId, name, time, 30, 'alarm');
  }

  return identifier;
}

export async function scheduleRoutineReminder(
  routineId: string,
  time: string, // "HH:MM"
  name: string
): Promise<string> {
  const [hour, minute] = time.split(':').map(Number);

  return scheduleNotification({
    id: `routine-${routineId}`,
    title: name === 'Morning Routine' ? 'Your morning is ready.' : `${name} is ready.`,
    body: 'Tap to start when you are.',
    tier: 'gentle',
    hour,
    minute,
    repeats: true,
  });
}

export async function scheduleEscalation(
  medicationId: string,
  name: string,
  baseTime: string,
  delayMinutes: number,
  newTier: NotificationTier
): Promise<string> {
  const [baseHour, baseMinute] = baseTime.split(':').map(Number);
  let escalatedMinute = baseMinute + delayMinutes;
  let escalatedHour = baseHour;

  while (escalatedMinute >= 60) {
    escalatedMinute -= 60;
    escalatedHour += 1;
  }
  if (escalatedHour >= 24) escalatedHour -= 24;

  const bodyMap: Record<NotificationTier, string> = {
    gentle: `${name} is waiting when you're ready.`,
    timeSensitive: `Hey — ${name.toLowerCase()} meds are still waiting.`,
    alarm: `${name} — just a gentle nudge. Tap to log.`,
  };

  return scheduleNotification({
    id: `med-${medicationId}-esc-${delayMinutes}`,
    title: newTier === 'alarm' ? `${name}` : 'Meds reminder',
    body: bodyMap[newTier],
    tier: newTier,
    hour: escalatedHour,
    minute: escalatedMinute,
    repeats: true,
  });
}

// -- Cancellation --

export async function cancelNotification(id: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(id);
}

export async function cancelAllNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function cancelMedicationReminders(medicationId: string): Promise<void> {
  const ids = [
    `med-${medicationId}`,
    `med-${medicationId}-esc-15`,
    `med-${medicationId}-esc-30`,
  ];
  for (const id of ids) {
    try {
      await Notifications.cancelScheduledNotificationAsync(id);
    } catch {
      // Notification may not exist, that's fine
    }
  }
}

// -- Setup --

export function configureNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}
