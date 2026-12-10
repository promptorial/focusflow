import '../src/i18n';
import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet } from 'react-native';
import { COLORS } from '../src/constants/theme';
import { getDatabase } from '../src/db/database';
import { useAccessibilityStore } from '../src/stores/useAccessibilityStore';
import { useRoutineStore } from '../src/stores/useRoutineStore';
import { AccessibilityProvider, useAccessibility } from '../src/context/AccessibilityContext';
import AccessibilityButton from '../src/components/accessibility/AccessibilityButton';
import ErrorBoundary from '../src/components/ui/ErrorBoundary';
import SkeletonLoader from '../src/components/ui/SkeletonLoader';
import { reportError } from '../src/services/errorReporting';
import { configureNotificationHandler } from '../src/services/notifications';
import { trackEvent } from '../src/services/analytics';
import { initializePurchases } from '../src/services/purchases';
import { useNotificationResponse } from '../src/hooks/useNotificationResponse';

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);
  const loadAccessibility = useAccessibilityStore((s) => s.loadSettings);
  const loadRoutines = useRoutineStore((s) => s.loadRoutines);
  const createDefaultRoutines = useRoutineStore((s) => s.createDefaultRoutines);
  const routines = useRoutineStore((s) => s.routines);

  useEffect(() => {
    const init = async () => {
      try {
        // Configure notification handling
        configureNotificationHandler();

        // Initialize RevenueCat for in-app purchases
        await initializePurchases();

        // Initialize database (lazy init on first getDatabase call)
        getDatabase();

        // Load accessibility settings from SQLite
        loadAccessibility();

        // Load routines; create defaults if none exist
        loadRoutines();

        // Track app open
        trackEvent('app_opened');

        setIsReady(true);
      } catch (error) {
        reportError(error, 'fatal', {
          source: 'RootLayout',
          operation: 'init',
        });
        setIsReady(true);
      }
    };
    init();
  }, []);

  // Create default routines after first load if none exist
  useEffect(() => {
    if (isReady && routines.length === 0) {
      createDefaultRoutines();
    }
  }, [isReady, routines.length]);

  if (!isReady) {
    return (
      <View style={styles.loading}>
        <SkeletonLoader lines={4} showHeader={true} />
      </View>
    );
  }

  return (
    <ErrorBoundary fallbackMessage="FocusFlow couldn't start properly. Try closing and reopening the app.">
      <AccessibilityProvider>
        <RootContent />
      </AccessibilityProvider>
    </ErrorBoundary>
  );
}

function RootContent() {
  // Navigate to the correct tab when a notification is tapped
  useNotificationResponse();

  const { colors, isDark } = useAccessibility();
  const hasCustomSettings = useAccessibilityStore(
    (s) => s.fontScale !== 'default' || s.highContrast || s.darkMode !== 'system' || s.dyslexiaFont
  );

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bgPrimary },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="onboarding/welcome"
          options={{ headerShown: false, gestureEnabled: false }}
        />
        <Stack.Screen
          name="onboarding/choose-focus"
          options={{ headerShown: false, gestureEnabled: false }}
        />
        <Stack.Screen
          name="onboarding/first-action"
          options={{ headerShown: false, gestureEnabled: false }}
        />
        <Stack.Screen
          name="settings/index"
          options={{ headerShown: true, title: 'Settings' }}
        />
      </Stack>
      <AccessibilityButton hasCustomSettings={hasCustomSettings} />
    </>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.light.bgPrimary,
  },
});
