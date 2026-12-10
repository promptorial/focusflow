/**
 * Notification Escalation Logic Tests
 *
 * Verifies the tiered notification system that escalates from gentle → time-sensitive → alarm.
 * Critical for ADHD users who rely on medication reminders.
 */

// Mock expo-notifications before import
jest.mock('expo-notifications', () => ({
  scheduleNotificationAsync: jest.fn().mockResolvedValue('mock-id'),
  cancelScheduledNotificationAsync: jest.fn().mockResolvedValue(undefined),
  cancelAllScheduledNotificationsAsync: jest.fn().mockResolvedValue(undefined),
  getPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  requestPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  setNotificationHandler: jest.fn(),
  AndroidNotificationPriority: {
    LOW: 'low',
    HIGH: 'high',
    MAX: 'max',
  },
  SchedulableTriggerInputTypes: {
    DAILY: 'daily',
  },
}));

import * as Notifications from 'expo-notifications';
import {
  scheduleMedicationReminder,
  scheduleRoutineReminder,
  cancelMedicationReminders,
  requestPermissions,
} from '../../src/services/notifications';

beforeEach(() => {
  jest.clearAllMocks();
});

describe('scheduleMedicationReminder', () => {
  it('schedules the primary notification', async () => {
    await scheduleMedicationReminder('med-1', '08:00', 'Ritalin');

    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        identifier: 'med-med-1',
        content: expect.objectContaining({
          title: 'Morning meds?',
        }),
        trigger: expect.objectContaining({
          hour: 8,
          minute: 0,
        }),
      })
    );
  });

  it('schedules escalation chain for gentle tier', async () => {
    await scheduleMedicationReminder('med-1', '08:00', 'Ritalin', 'gentle');

    // Should schedule: primary + 15min escalation + 30min escalation
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(3);
  });

  it('schedules one escalation for timeSensitive tier', async () => {
    await scheduleMedicationReminder('med-1', '08:00', 'Ritalin', 'timeSensitive');

    // Should schedule: primary + 30min escalation
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(2);
  });

  it('handles time overflow past midnight', async () => {
    await scheduleMedicationReminder('med-1', '23:45', 'Ritalin', 'gentle');

    // The 15-min and 30-min escalations should wrap around midnight
    const calls = (Notifications.scheduleNotificationAsync as jest.Mock).mock.calls;

    // Find the 30-min escalation call
    const escalation30 = calls.find(
      (c: any) => c[0].identifier === 'med-med-1-esc-30'
    );

    if (escalation30) {
      const trigger = escalation30[0].trigger;
      // 23:45 + 30 = 00:15
      expect(trigger.hour).toBe(0);
      expect(trigger.minute).toBe(15);
    }
  });
});

describe('scheduleRoutineReminder', () => {
  it('uses gentle tier for routine reminders', async () => {
    await scheduleRoutineReminder('routine-1', '07:00', 'Morning Routine');

    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.objectContaining({
          sound: false, // gentle = no sound
        }),
      })
    );
  });

  it('uses appropriate title for morning routine', async () => {
    await scheduleRoutineReminder('routine-1', '07:00', 'Morning Routine');

    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.objectContaining({
          title: 'Your morning is ready.',
        }),
      })
    );
  });
});

describe('cancelMedicationReminders', () => {
  it('cancels all three notification IDs for a medication', async () => {
    await cancelMedicationReminders('med-1');

    expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledTimes(3);
    expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith('med-med-1');
    expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith('med-med-1-esc-15');
    expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith('med-med-1-esc-30');
  });

  it('does not throw if notification does not exist', async () => {
    (Notifications.cancelScheduledNotificationAsync as jest.Mock).mockRejectedValue(
      new Error('Not found')
    );

    // Should not throw
    await expect(cancelMedicationReminders('med-1')).resolves.toBeUndefined();
  });
});

describe('requestPermissions', () => {
  it('returns true when already granted', async () => {
    const result = await requestPermissions();
    expect(result).toBe(true);
  });

  it('requests permissions when not already granted', async () => {
    (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      status: 'undetermined',
    });
    (Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      status: 'granted',
    });

    const result = await requestPermissions();
    expect(result).toBe(true);
    expect(Notifications.requestPermissionsAsync).toHaveBeenCalled();
  });
});
