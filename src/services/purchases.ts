// ============================================================
// In-App Purchase Service — RevenueCat Integration
// ============================================================

import { Platform } from 'react-native';
import Purchases, {
  type CustomerInfo,
  type PurchasesOfferings,
  type PurchasesPackage,
  LOG_LEVEL,
} from 'react-native-purchases';
import { reportServiceError } from './errorReporting';
import { trackEvent } from './analytics';
import { ENV } from '../config/env';

export type SubscriptionTier = 'free' | 'student' | 'premium' | 'pro' | 'lifetime';

export interface SubscriptionStatus {
  tier: SubscriptionTier;
  isActive: boolean;
  expiresAt: string | null;
  trialActive: boolean;
  trialDaysRemaining: number | null;
}

export const PRICING = {
  student: {
    monthly: 3.49,
    annual: 24.99,
    annualMonthly: 2.08,
  },
  premium: {
    monthly: 6.99,
    annual: 49.99,
    annualMonthly: 4.17,
  },
  pro: {
    monthly: 14.99,
    annual: 99.99,
    annualMonthly: 8.33,
  },
  lifetime: {
    oneTime: 129.99,
  },
};

// -- RevenueCat entitlement IDs (must match your RevenueCat dashboard) --
const ENTITLEMENT_IDS = {
  lifetime: 'focusflow_lifetime',
  pro: 'focusflow_pro',
  premium: 'focusflow_premium',
  student: 'focusflow_student',
} as const;

// -- Product IDs (must match App Store Connect / Google Play Console) --
export const PRODUCT_IDS = {
  lifetimeOnce: 'focusflow_lifetime',
  proAnnual: 'focusflow_pro_annual',
  proMonthly: 'focusflow_pro_monthly',
  premiumAnnual: 'focusflow_premium_annual',
  premiumMonthly: 'focusflow_premium_monthly',
} as const;

// Features gated by tier
export const FEATURE_ACCESS: Record<string, SubscriptionTier[]> = {
  // Free features
  'routine.morning': ['free', 'student', 'premium', 'pro', 'lifetime'],
  'routine.evening': ['free', 'student', 'premium', 'pro', 'lifetime'],
  'meds.reminder_basic': ['free', 'student', 'premium', 'pro', 'lifetime'],
  'meds.dose_log': ['free', 'student', 'premium', 'pro', 'lifetime'],
  'meds.did_i_take': ['free', 'student', 'premium', 'pro', 'lifetime'],
  'timer.visual': ['free', 'student', 'premium', 'pro', 'lifetime'],
  'timer.presets': ['free', 'student', 'premium', 'pro', 'lifetime'],
  'emotion.label': ['free', 'student', 'premium', 'pro', 'lifetime'],
  'emotion.rsd_sos': ['free', 'student', 'premium', 'pro', 'lifetime'],
  'emotion.crisis': ['free', 'student', 'premium', 'pro', 'lifetime'],
  'unstuck.cant_start': ['free', 'student', 'premium', 'pro', 'lifetime'],
  'unstuck.dice_roll': ['free', 'student', 'premium', 'pro', 'lifetime'],
  'unstuck.random_pick': ['free', 'student', 'premium', 'pro', 'lifetime'],
  'unstuck.five_min_lie': ['free', 'student', 'premium', 'pro', 'lifetime'],
  'unstuck.brain_dump': ['free', 'student', 'premium', 'pro', 'lifetime'],
  'education.free_modules': ['free', 'student', 'premium', 'pro', 'lifetime'],
  'clock.persistent': ['free', 'student', 'premium', 'pro', 'lifetime'],
  'accessibility.all': ['free', 'student', 'premium', 'pro', 'lifetime'],

  // Premium features
  'routine.unlimited': ['student', 'premium', 'pro', 'lifetime'],
  'routine.med_aware': ['student', 'premium', 'pro', 'lifetime'],
  'routine.transition_audio': ['student', 'premium', 'pro', 'lifetime'],
  'meds.pharmacokinetic_curve': ['student', 'premium', 'pro', 'lifetime'],
  'meds.effectiveness_rating': ['student', 'premium', 'pro', 'lifetime'],
  'meds.side_effects': ['student', 'premium', 'pro', 'lifetime'],
  'meds.doctor_report': ['student', 'premium', 'pro', 'lifetime'],
  'meds.refill_reminders': ['student', 'premium', 'pro', 'lifetime'],
  'meds.supplements': ['student', 'premium', 'pro', 'lifetime'],
  'timer.estimation_trainer': ['student', 'premium', 'pro', 'lifetime'],
  'timer.departure_calc': ['student', 'premium', 'pro', 'lifetime'],
  'timer.session_map': ['student', 'premium', 'pro', 'lifetime'],
  'timer.hyperfocus_checkpoint': ['student', 'premium', 'pro', 'lifetime'],
  'emotion.mood_med_correlation': ['student', 'premium', 'pro', 'lifetime'],
  'emotion.energy_tracking': ['student', 'premium', 'pro', 'lifetime'],
  'emotion.pattern_reports': ['student', 'premium', 'pro', 'lifetime'],
  'emotion.journal': ['student', 'premium', 'pro', 'lifetime'],
  'emotion.waiting_mode': ['student', 'premium', 'pro', 'lifetime'],
  'unstuck.short_list': ['student', 'premium', 'pro', 'lifetime'],
  'unstuck.break_down': ['student', 'premium', 'pro', 'lifetime'],
  'unstuck.task_triage': ['student', 'premium', 'pro', 'lifetime'],
  'unstuck.body_doubling': ['student', 'premium', 'pro', 'lifetime'],
  'education.premium_modules': ['student', 'premium', 'pro', 'lifetime'],
  'insights.weekly': ['student', 'premium', 'pro', 'lifetime'],
  'cycle.tracking': ['student', 'premium', 'pro', 'lifetime'],
  'wellness.caffeine_exercise_sleep': ['student', 'premium', 'pro', 'lifetime'],

  // Pro features
  'family.profiles': ['pro', 'lifetime'],
  'family.shared_dashboard': ['pro', 'lifetime'],
  'family.child_gamification': ['pro', 'lifetime'],
  'reports.multi_person': ['pro', 'lifetime'],
  'partner.sharing': ['pro', 'lifetime'],
};

const DEFAULT_FREE_STATUS: SubscriptionStatus = {
  tier: 'free',
  isActive: true,
  expiresAt: null,
  trialActive: false,
  trialDaysRemaining: null,
};

// ============================================================
// Initialization
// ============================================================

/**
 * Call once at app startup (in _layout.tsx).
 * Configures RevenueCat with the platform-appropriate API key.
 */
export async function initializePurchases(): Promise<void> {
  try {
    if (__DEV__) {
      Purchases.setLogLevel(LOG_LEVEL.DEBUG);
    }

    const apiKey = Platform.OS === 'ios'
      ? ENV.revenueCat.ios
      : ENV.revenueCat.android;

    Purchases.configure({ apiKey });
  } catch (error) {
    reportServiceError(error, 'purchases', 'initializePurchases');
  }
}

// ============================================================
// Subscription Status
// ============================================================

/**
 * Map RevenueCat's CustomerInfo to our internal SubscriptionStatus.
 * Checks entitlements from highest tier down.
 */
function mapCustomerInfoToStatus(info: CustomerInfo): SubscriptionStatus {
  const entitlements = info.entitlements.active;

  // Check from highest tier down
  if (entitlements[ENTITLEMENT_IDS.lifetime]?.isActive) {
    return {
      tier: 'lifetime',
      isActive: true,
      expiresAt: null,
      trialActive: false,
      trialDaysRemaining: null,
    };
  }

  if (entitlements[ENTITLEMENT_IDS.pro]?.isActive) {
    const ent = entitlements[ENTITLEMENT_IDS.pro];
    return {
      tier: 'pro',
      isActive: true,
      expiresAt: ent.expirationDate ?? null,
      trialActive: ent.periodType === 'TRIAL',
      trialDaysRemaining: calculateTrialDaysRemaining(ent.expirationDate),
    };
  }

  if (entitlements[ENTITLEMENT_IDS.premium]?.isActive) {
    const ent = entitlements[ENTITLEMENT_IDS.premium];
    return {
      tier: 'premium',
      isActive: true,
      expiresAt: ent.expirationDate ?? null,
      trialActive: ent.periodType === 'TRIAL',
      trialDaysRemaining: calculateTrialDaysRemaining(ent.expirationDate),
    };
  }

  if (entitlements[ENTITLEMENT_IDS.student]?.isActive) {
    const ent = entitlements[ENTITLEMENT_IDS.student];
    return {
      tier: 'student',
      isActive: true,
      expiresAt: ent.expirationDate ?? null,
      trialActive: false,
      trialDaysRemaining: null,
    };
  }

  return DEFAULT_FREE_STATUS;
}

function calculateTrialDaysRemaining(expirationDate: string | null): number | null {
  if (!expirationDate) return null;
  const expires = new Date(expirationDate);
  const now = new Date();
  const diff = expires.getTime() - now.getTime();
  if (diff <= 0) return 0;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

/**
 * Get the current subscription status from RevenueCat.
 */
export async function getSubscriptionStatus(): Promise<SubscriptionStatus> {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    return mapCustomerInfoToStatus(customerInfo);
  } catch (error) {
    reportServiceError(error, 'purchases', 'getSubscriptionStatus');
    return DEFAULT_FREE_STATUS;
  }
}

// ============================================================
// Offerings & Purchasing
// ============================================================

/**
 * Get available offerings (products) from RevenueCat.
 * Returns the packages the user can purchase.
 */
export async function getOfferings(): Promise<PurchasesOfferings | null> {
  try {
    const offerings = await Purchases.getOfferings();
    return offerings;
  } catch (error) {
    reportServiceError(error, 'purchases', 'getOfferings');
    return null;
  }
}

/**
 * Purchase a specific package from an offering.
 */
export async function purchasePackage(pkg: PurchasesPackage): Promise<SubscriptionStatus> {
  try {
    trackEvent('paywall_shown');
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    const status = mapCustomerInfoToStatus(customerInfo);
    trackEvent('subscription_purchased', { tier: status.tier });
    return status;
  } catch (error: any) {
    // User cancelled — not an error
    if (error.userCancelled) {
      return getSubscriptionStatus();
    }
    reportServiceError(error, 'purchases', 'purchasePackage');
    throw error;
  }
}

/**
 * Restore previous purchases (Apple requires this button).
 */
export async function restorePurchases(): Promise<SubscriptionStatus> {
  try {
    trackEvent('restore_purchases_tapped');
    const customerInfo = await Purchases.restorePurchases();
    return mapCustomerInfoToStatus(customerInfo);
  } catch (error) {
    reportServiceError(error, 'purchases', 'restorePurchases');
    throw error;
  }
}

// ============================================================
// Feature Access
// ============================================================

export function hasAccess(feature: string, tier: SubscriptionTier): boolean {
  const allowedTiers = FEATURE_ACCESS[feature];
  if (!allowedTiers) return false;
  return allowedTiers.includes(tier);
}

// ============================================================
// Listener for real-time subscription changes
// ============================================================

/**
 * Register a listener for subscription status changes.
 * Call once at app startup. The callback fires whenever the user's
 * entitlements change (purchase, renewal, expiration, etc.).
 */
export function onSubscriptionChange(
  callback: (status: SubscriptionStatus) => void,
): void {
  Purchases.addCustomerInfoUpdateListener((info) => {
    const status = mapCustomerInfoToStatus(info);
    callback(status);
  });
}
