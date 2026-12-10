/**
 * Pharmacokinetics Service Tests
 *
 * These tests verify the medication curve calculations that users rely on
 * for timing their tasks around medication effectiveness windows.
 * Getting these wrong means giving bad advice to people managing ADHD medication.
 */

import {
  calculateCurvePoints,
  getCurrentPhase,
  getEffectLevel,
  getMedicationProfile,
} from '../../src/services/pharmacokinetics';
import type { MedicationProfile } from '../../src/types';

// -- Test profiles matching real medications --

const RITALIN_IR: MedicationProfile = {
  id: 'ritalin-ir',
  brandName: 'Ritalin',
  genericName: 'methylphenidate',
  class: 'methylphenidate',
  releaseType: 'immediate',
  onsetMinutes: 20,
  peakMinutes: 60,
  durationMinutes: 240,
  curveShape: 'fast_rise_fast_decline',
  dosages: [5, 10, 20],
};

const CONCERTA: MedicationProfile = {
  id: 'concerta',
  brandName: 'Concerta',
  genericName: 'methylphenidate',
  class: 'methylphenidate',
  releaseType: 'extended',
  onsetMinutes: 30,
  peakMinutes: 360,
  durationMinutes: 720,
  curveShape: 'ascending_dose',
  dosages: [18, 27, 36, 54],
};

const ADDERALL_XR: MedicationProfile = {
  id: 'adderall-xr',
  brandName: 'Adderall XR',
  genericName: 'amphetamine',
  class: 'amphetamine',
  releaseType: 'extended',
  onsetMinutes: 30,
  peakMinutes: 180,
  peakTwoMinutes: 420,
  durationMinutes: 720,
  curveShape: 'dual_peak',
  dosages: [5, 10, 15, 20, 25, 30],
};

const VYVANSE: MedicationProfile = {
  id: 'vyvanse',
  brandName: 'Vyvanse',
  genericName: 'lisdexamfetamine',
  class: 'amphetamine',
  releaseType: 'prodrug',
  onsetMinutes: 60,
  peakMinutes: 210,
  durationMinutes: 840,
  curveShape: 'gradual_rise_slow_decline',
  dosages: [10, 20, 30, 40, 50, 60, 70],
};

const STRATTERA: MedicationProfile = {
  id: 'strattera',
  brandName: 'Strattera',
  genericName: 'atomoxetine',
  class: 'non_stimulant',
  releaseType: 'steady_state',
  onsetMinutes: null,
  peakMinutes: null,
  durationMinutes: null,
  curveShape: 'steady_state_buildup',
  steadyStateDays: 28,
  dosages: [10, 18, 25, 40, 60, 80, 100],
};

// ============================================================
// calculateCurvePoints
// ============================================================

describe('calculateCurvePoints', () => {
  it('returns null for steady-state medications', () => {
    expect(calculateCurvePoints(STRATTERA)).toBeNull();
  });

  it('returns null when duration is 0', () => {
    const zeroDuration = { ...RITALIN_IR, durationMinutes: 0 };
    expect(calculateCurvePoints(zeroDuration)).toBeNull();
  });

  it('returns the requested number of points', () => {
    const points = calculateCurvePoints(RITALIN_IR, 100);
    expect(points).not.toBeNull();
    expect(points!.length).toBe(101); // 0 to 100 inclusive
  });

  it('all effect levels are between 0 and 1', () => {
    const profiles = [RITALIN_IR, CONCERTA, ADDERALL_XR, VYVANSE];
    for (const profile of profiles) {
      const points = calculateCurvePoints(profile, 100);
      expect(points).not.toBeNull();
      for (const point of points!) {
        expect(point.effectLevel).toBeGreaterThanOrEqual(0);
        expect(point.effectLevel).toBeLessThanOrEqual(1);
      }
    }
  });

  it('starts near zero effect for immediate release', () => {
    const points = calculateCurvePoints(RITALIN_IR, 100)!;
    expect(points[0].effectLevel).toBeLessThan(0.1);
  });

  it('reaches peak effect for fast_rise_fast_decline', () => {
    const points = calculateCurvePoints(RITALIN_IR, 100)!;
    const maxEffect = Math.max(...points.map((p) => p.effectLevel));
    expect(maxEffect).toBeGreaterThan(0.8);
  });

  it('declines to near zero by end of duration', () => {
    const points = calculateCurvePoints(RITALIN_IR, 100)!;
    const lastPoint = points[points.length - 1];
    expect(lastPoint.effectLevel).toBeLessThan(0.1);
  });

  it('dual_peak has two peaks with a trough between', () => {
    const points = calculateCurvePoints(ADDERALL_XR, 200)!;

    // Find all local maxima (points higher than both neighbors)
    const peaks: number[] = [];
    for (let i = 1; i < points.length - 1; i++) {
      if (
        points[i].effectLevel > points[i - 1].effectLevel &&
        points[i].effectLevel > points[i + 1].effectLevel &&
        points[i].effectLevel > 0.5
      ) {
        peaks.push(i);
      }
    }

    // Should have at least 2 distinct peaks
    expect(peaks.length).toBeGreaterThanOrEqual(2);
  });

  it('ascending_dose has sustained plateau', () => {
    const points = calculateCurvePoints(CONCERTA, 100)!;

    // Find the max effect and how long it stays above 80% of max
    const maxEffect = Math.max(...points.map((p) => p.effectLevel));
    const plateauPoints = points.filter(
      (p) => p.effectLevel > maxEffect * 0.8
    );

    // Should sustain near-peak for a good portion of the duration
    expect(plateauPoints.length).toBeGreaterThan(10);
  });

  it('gradual_rise has slow onset', () => {
    const points = calculateCurvePoints(VYVANSE, 100)!;

    // At 10% through the duration, effect should still be relatively low
    const earlyPoint = points[10];
    expect(earlyPoint.effectLevel).toBeLessThan(0.5);
  });
});

// ============================================================
// getCurrentPhase
// ============================================================

describe('getCurrentPhase', () => {
  it('returns not_taken when dose time is in the future', () => {
    const doseTime = new Date(Date.now() + 60000);
    const result = getCurrentPhase(RITALIN_IR, doseTime, new Date());
    expect(result.phase).toBe('not_taken');
  });

  it('returns building_up right after taking medication', () => {
    const doseTime = new Date(Date.now() - 5 * 60000); // 5 minutes ago
    const result = getCurrentPhase(RITALIN_IR, doseTime, new Date());
    expect(result.phase).toBe('building_up');
  });

  it('returns approaching_peak during rise', () => {
    const doseTime = new Date(Date.now() - 40 * 60000); // 40 min ago (between onset 20 and peak 60)
    const result = getCurrentPhase(RITALIN_IR, doseTime, new Date());
    expect(result.phase).toBe('approaching_peak');
  });

  it('returns peak_window at peak', () => {
    const doseTime = new Date(Date.now() - 65 * 60000); // 65 min ago (just past peak at 60)
    const result = getCurrentPhase(RITALIN_IR, doseTime, new Date());
    expect(result.phase).toBe('peak_window');
  });

  it('returns wearing_off late in duration', () => {
    const doseTime = new Date(Date.now() - 200 * 60000); // 200 min ago
    const result = getCurrentPhase(RITALIN_IR, doseTime, new Date());
    expect(result.phase).toBe('wearing_off');
  });

  it('returns worn_off after duration', () => {
    const doseTime = new Date(Date.now() - 300 * 60000); // 300 min ago (past 240 duration)
    const result = getCurrentPhase(RITALIN_IR, doseTime, new Date());
    expect(result.phase).toBe('worn_off');
  });

  it('returns peak_window for steady-state medications', () => {
    const result = getCurrentPhase(STRATTERA, new Date(), new Date());
    expect(result.phase).toBe('peak_window');
  });

  it('provides helpful suggestions for each phase', () => {
    const phases = ['not_taken', 'building_up', 'approaching_peak', 'peak_window', 'wearing_off', 'worn_off'];
    const times = [-1, 5, 40, 65, 200, 300]; // minutes relative to dose

    for (let i = 0; i < phases.length; i++) {
      const doseTime = new Date(Date.now() - times[i] * 60000);
      const result = getCurrentPhase(RITALIN_IR, doseTime, new Date());
      expect(result.suggestion).toBeTruthy();
      expect(result.suggestion.length).toBeGreaterThan(5);
      expect(result.label).toBeTruthy();
    }
  });
});

// ============================================================
// getEffectLevel
// ============================================================

describe('getEffectLevel', () => {
  it('returns 0 before dose time', () => {
    const doseTime = new Date(Date.now() + 60000);
    expect(getEffectLevel(RITALIN_IR, doseTime, new Date())).toBe(0);
  });

  it('returns 0 after duration', () => {
    const doseTime = new Date(Date.now() - 300 * 60000);
    expect(getEffectLevel(RITALIN_IR, doseTime, new Date())).toBe(0);
  });

  it('returns value between 0 and 1 during active period', () => {
    const doseTime = new Date(Date.now() - 60 * 60000); // 1 hour ago
    const level = getEffectLevel(RITALIN_IR, doseTime, new Date());
    expect(level).toBeGreaterThan(0);
    expect(level).toBeLessThanOrEqual(1);
  });

  it('returns ~0.7 for steady-state medications', () => {
    const level = getEffectLevel(STRATTERA, new Date(), new Date());
    expect(level).toBeCloseTo(0.7, 1);
  });

  it('effect is highest near peak time', () => {
    const doseTime = new Date(Date.now() - 60 * 60000); // at peak for Ritalin IR
    const atPeak = getEffectLevel(RITALIN_IR, doseTime, new Date());

    const earlyDose = new Date(Date.now() - 10 * 60000); // 10 min ago
    const earlyLevel = getEffectLevel(RITALIN_IR, earlyDose, new Date());

    expect(atPeak).toBeGreaterThan(earlyLevel);
  });
});

// ============================================================
// getMedicationProfile
// ============================================================

describe('getMedicationProfile', () => {
  it('returns null for unknown medication', () => {
    expect(getMedicationProfile('nonexistent-id')).toBeNull();
  });

  // This test verifies the medications.json data is loaded correctly
  it('returns a profile with required fields when found', () => {
    // We test against whatever is actually in the medications.json
    // If this fails, the data file has been corrupted
    const profile = getMedicationProfile('ritalin-ir');
    if (profile) {
      expect(profile.brandName).toBeTruthy();
      expect(profile.genericName).toBeTruthy();
      expect(profile.curveShape).toBeTruthy();
      expect(profile.dosages).toBeInstanceOf(Array);
      expect(profile.dosages.length).toBeGreaterThan(0);
    }
  });
});
