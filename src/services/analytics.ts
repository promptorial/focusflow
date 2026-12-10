// ============================================================
// Analytics Service
// ============================================================
// Tracks key user events for understanding app usage.
// In production, wire this to Firebase Analytics, PostHog, or Mixpanel.
// For now, provides structured logging and a single swap point.

import { ENV } from '../config/env';

type EventName =
  // Onboarding
  | 'onboarding_started'
  | 'onboarding_focus_chosen'
  | 'onboarding_completed'
  | 'onboarding_skipped'
  // Routines
  | 'routine_started'
  | 'routine_completed'
  | 'routine_step_completed'
  | 'routine_step_skipped'
  | 'routine_created'
  | 'bad_brain_day_activated'
  // Medication
  | 'medication_added'
  | 'dose_logged'
  | 'dose_skipped'
  | 'curve_viewed'
  // Timer
  | 'timer_started'
  | 'timer_completed'
  | 'estimation_submitted'
  // Emotion
  | 'emotion_logged'
  | 'rsd_sos_opened'
  | 'crisis_resource_tapped'
  // Unstuck
  | 'unstuck_method_used'
  | 'brain_dump_completed'
  | 'task_added'
  // Premium
  | 'paywall_shown'
  | 'trial_started'
  | 'subscription_purchased'
  | 'subscription_cancelled'
  | 'restore_purchases_tapped'
  // Settings
  | 'accessibility_changed'
  | 'tab_hidden'
  | 'export_generated'
  // Engagement
  | 'app_opened'
  | 'app_backgrounded'
  | 'day_mode_changed';

interface EventProperties {
  [key: string]: string | number | boolean | undefined;
}

/**
 * Track an analytics event.
 */
export function trackEvent(name: EventName, properties?: EventProperties): void {
  if (!ENV.analytics.enabled) {
    if (__DEV__) {
      console.warn(`[Analytics] ${name}`, properties ?? '');
    }
    return;
  }

  // TODO: Replace with real analytics SDK
  //
  // Firebase Analytics:
  //   analytics().logEvent(name, properties);
  //
  // PostHog:
  //   posthog.capture(name, properties);
  //
  // Mixpanel:
  //   mixpanel.track(name, properties);
}

/**
 * Identify the user (for analytics that support user profiles).
 * Call after sign-up or sign-in.
 */
export function identifyUser(userId: string, traits?: EventProperties): void {
  if (!ENV.analytics.enabled) return;

  // TODO: Replace with real analytics SDK
  // posthog.identify(userId, traits);
}

/**
 * Set a super property that attaches to all subsequent events.
 */
export function setUserProperty(key: string, value: string | number | boolean): void {
  if (!ENV.analytics.enabled) return;

  // TODO: Replace with real analytics SDK
  // analytics().setUserProperty(key, String(value));
}

/**
 * Track screen views for navigation analytics.
 */
export function trackScreen(screenName: string): void {
  if (!ENV.analytics.enabled) {
    if (__DEV__) {
      console.warn(`[Analytics] Screen: ${screenName}`);
    }
    return;
  }

  // TODO: Replace with real analytics SDK
  // analytics().logScreenView({ screen_name: screenName });
}
