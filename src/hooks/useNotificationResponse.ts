// ============================================================
// Notification Response Hook — Deep linking from notifications
// ============================================================
// Listens for notification taps and navigates to the correct tab.

import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { reportServiceError } from '../services/errorReporting';

/**
 * Call this once in the root layout to handle notification taps.
 * Routes based on the `id` field in notification data:
 *   - `med-*`     → /(tabs)/meds
 *   - `routine-*` → /(tabs)/my-day
 */
export function useNotificationResponse(): void {
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        try {
          const data = response.notification.request.content.data;
          const id = (data?.id as string) ?? '';

          if (id.startsWith('med-')) {
            router.navigate('/(tabs)/meds');
          } else if (id.startsWith('routine-')) {
            router.navigate('/(tabs)/my-day');
          }
          // Default: no navigation — stay on current screen
        } catch (error) {
          reportServiceError(
            error,
            'notifications',
            'handleNotificationResponse',
          );
        }
      },
    );

    return () => subscription.remove();
  }, []);
}
