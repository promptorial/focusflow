/**
 * Purchase / Feature Access Tests
 *
 * Verifies the feature gating logic that controls what free vs paid users can access.
 * Getting this wrong means either giving away premium features or blocking free users
 * from core functionality.
 */

import { hasAccess, FEATURE_ACCESS, PRICING } from '../../src/services/purchases';
import type { SubscriptionTier } from '../../src/services/purchases';

// ============================================================
// hasAccess — Feature gating
// ============================================================

describe('hasAccess', () => {
  const ALL_TIERS: SubscriptionTier[] = ['free', 'student', 'premium', 'pro', 'lifetime'];

  describe('free features are accessible to all tiers', () => {
    const freeFeatures = [
      'routine.morning',
      'routine.evening',
      'meds.reminder_basic',
      'meds.dose_log',
      'meds.did_i_take',
      'timer.visual',
      'timer.presets',
      'emotion.label',
      'emotion.rsd_sos',
      'emotion.crisis',
      'unstuck.cant_start',
      'unstuck.dice_roll',
      'unstuck.random_pick',
      'unstuck.five_min_lie',
      'unstuck.brain_dump',
      'education.free_modules',
      'clock.persistent',
      'accessibility.all',
    ];

    for (const feature of freeFeatures) {
      it(`${feature} is available to all tiers`, () => {
        for (const tier of ALL_TIERS) {
          expect(hasAccess(feature, tier)).toBe(true);
        }
      });
    }
  });

  describe('premium features are NOT available to free tier', () => {
    const premiumFeatures = [
      'routine.unlimited',
      'routine.med_aware',
      'meds.pharmacokinetic_curve',
      'meds.doctor_report',
      'timer.estimation_trainer',
      'timer.departure_calc',
      'emotion.mood_med_correlation',
      'insights.weekly',
    ];

    for (const feature of premiumFeatures) {
      it(`${feature} is blocked for free users`, () => {
        expect(hasAccess(feature, 'free')).toBe(false);
      });

      it(`${feature} is available to student tier`, () => {
        expect(hasAccess(feature, 'student')).toBe(true);
      });

      it(`${feature} is available to premium tier`, () => {
        expect(hasAccess(feature, 'premium')).toBe(true);
      });
    }
  });

  describe('pro features are only available to pro and lifetime', () => {
    const proFeatures = [
      'family.profiles',
      'family.shared_dashboard',
      'family.child_gamification',
      'reports.multi_person',
      'partner.sharing',
    ];

    for (const feature of proFeatures) {
      it(`${feature} is blocked for free users`, () => {
        expect(hasAccess(feature, 'free')).toBe(false);
      });

      it(`${feature} is blocked for student users`, () => {
        expect(hasAccess(feature, 'student')).toBe(false);
      });

      it(`${feature} is blocked for premium users`, () => {
        expect(hasAccess(feature, 'premium')).toBe(false);
      });

      it(`${feature} is available to pro users`, () => {
        expect(hasAccess(feature, 'pro')).toBe(true);
      });

      it(`${feature} is available to lifetime users`, () => {
        expect(hasAccess(feature, 'lifetime')).toBe(true);
      });
    }
  });

  it('returns false for unknown features', () => {
    expect(hasAccess('nonexistent.feature', 'pro')).toBe(false);
  });
});

// ============================================================
// PRICING — Sanity checks
// ============================================================

describe('PRICING', () => {
  it('annual is cheaper per month than monthly for all tiers', () => {
    for (const tier of ['student', 'premium', 'pro'] as const) {
      expect(PRICING[tier].annualMonthly).toBeLessThan(PRICING[tier].monthly);
    }
  });

  it('tiers are priced in ascending order', () => {
    expect(PRICING.student.monthly).toBeLessThan(PRICING.premium.monthly);
    expect(PRICING.premium.monthly).toBeLessThan(PRICING.pro.monthly);
  });

  it('lifetime is more than annual pro but reasonable', () => {
    expect(PRICING.lifetime.oneTime).toBeGreaterThan(PRICING.pro.annual);
    expect(PRICING.lifetime.oneTime).toBeLessThan(PRICING.pro.annual * 3);
  });
});

// ============================================================
// FEATURE_ACCESS — Consistency checks
// ============================================================

describe('FEATURE_ACCESS', () => {
  it('every feature has at least one allowed tier', () => {
    for (const [feature, tiers] of Object.entries(FEATURE_ACCESS)) {
      expect(tiers.length).toBeGreaterThan(0);
    }
  });

  it('lifetime has access to every feature that pro has', () => {
    for (const [feature, tiers] of Object.entries(FEATURE_ACCESS)) {
      if (tiers.includes('pro')) {
        expect(tiers).toContain('lifetime');
      }
    }
  });

  it('pro has access to every feature that premium has', () => {
    for (const [feature, tiers] of Object.entries(FEATURE_ACCESS)) {
      if (tiers.includes('premium')) {
        expect(tiers).toContain('pro');
      }
    }
  });

  it('premium has access to every feature that student has', () => {
    for (const [feature, tiers] of Object.entries(FEATURE_ACCESS)) {
      if (tiers.includes('student')) {
        expect(tiers).toContain('premium');
      }
    }
  });

  it('crisis resources are always free (safety critical)', () => {
    expect(FEATURE_ACCESS['emotion.crisis']).toContain('free');
    expect(FEATURE_ACCESS['emotion.rsd_sos']).toContain('free');
  });

  it('accessibility is always free', () => {
    expect(FEATURE_ACCESS['accessibility.all']).toContain('free');
  });
});
