// ============================================================
// Environment Configuration
// ============================================================
// Centralized config that changes between dev/staging/production.
// Values are set via app.config.ts extras or build-time constants.

export const ENV = {
  /**
   * Current environment.
   * In development builds, __DEV__ is true.
   */
  isDev: __DEV__,

  /**
   * App version from Constants (set in app.json).
   */
  appVersion: '1.0.0',

  /**
   * RevenueCat API keys — replace with real keys before launch.
   * Get these from https://app.revenuecat.com
   */
  revenueCat: {
    // Test key works for both platforms during development.
    // Replace with platform-specific production keys before App Store submission.
    // Get production keys from: https://app.revenuecat.com → Project Settings → API Keys
    ios: 'test_kncKawCizQgGtHswDnBlKPlDYWC',
    android: 'test_kncKawCizQgGtHswDnBlKPlDYWC',
  },

  /**
   * Sentry DSN for crash reporting.
   * Get this from https://sentry.io
   */
  sentryDsn: __DEV__
    ? '' // No reporting in dev
    : 'YOUR_SENTRY_DSN_HERE',

  /**
   * Analytics — disable in dev to keep data clean.
   */
  analytics: {
    enabled: !__DEV__,
  },

  /**
   * Database name — same across environments since data is local.
   */
  databaseName: 'adhd-tracker.db',
} as const;
