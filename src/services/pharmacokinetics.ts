// ============================================================
// Pharmacokinetics Service — Medication curve calculations
// ============================================================

import medicationsData from '../data/medications.json';
import { MedicationProfile, CurveShape } from '../types';

export interface CurvePoint {
  minutesFromDose: number;
  effectLevel: number; // 0–1
}

export interface PhaseInfo {
  phase: 'not_taken' | 'building_up' | 'approaching_peak' | 'peak_window' | 'wearing_off' | 'worn_off';
  label: string;
  suggestion: string;
}

// -- Profile lookup --

export function getMedicationProfile(profileId: string): MedicationProfile | null {
  const profile = (medicationsData.medications as MedicationProfile[]).find(
    (m) => m.id === profileId
  );
  return profile ?? null;
}

// -- Curve calculation --

export function calculateCurvePoints(
  profile: MedicationProfile,
  numPoints: number = 50
): CurvePoint[] | null {
  if (profile.curveShape === 'steady_state_buildup') {
    return null; // No daily curve for steady-state medications
  }

  const onset = profile.onsetMinutes ?? 0;
  const peak = profile.peakMinutes ?? 0;
  const duration = profile.durationMinutes ?? 0;

  if (duration === 0) return null;

  const points: CurvePoint[] = [];

  for (let i = 0; i <= numPoints; i++) {
    const t = i / numPoints;
    const minutesFromDose = t * duration;
    let effectLevel: number;

    switch (profile.curveShape) {
      case 'fast_rise_fast_decline':
        effectLevel = fastRiseFastDecline(minutesFromDose, onset, peak, duration);
        break;

      case 'dual_peak':
        effectLevel = dualPeak(
          minutesFromDose,
          onset,
          peak,
          profile.peakTwoMinutes ?? peak + 180,
          duration
        );
        break;

      case 'ascending_dose':
        effectLevel = ascendingDose(minutesFromDose, onset, peak, duration);
        break;

      case 'gradual_rise_slow_decline':
        effectLevel = gradualRiseSlowDecline(minutesFromDose, onset, peak, duration);
        break;

      default:
        effectLevel = 0;
    }

    points.push({
      minutesFromDose: Math.round(minutesFromDose),
      effectLevel: Math.max(0, Math.min(1, effectLevel)),
    });
  }

  return points;
}

// -- Curve shape functions --

function fastRiseFastDecline(
  t: number,
  onset: number,
  peak: number,
  duration: number
): number {
  if (t < 0) return 0;
  if (t < onset) {
    // Rising: exponential approach
    return 0.3 * (t / onset);
  }
  if (t <= peak) {
    // Sharp rise to peak
    const progress = (t - onset) / (peak - onset);
    return 0.3 + 0.7 * Math.sin(progress * Math.PI * 0.5);
  }
  // Decline: exponential decay
  const decayProgress = (t - peak) / (duration - peak);
  return Math.exp(-3 * decayProgress);
}

function dualPeak(
  t: number,
  onset: number,
  peak1: number,
  peak2: number,
  duration: number
): number {
  if (t < 0) return 0;

  // First release (IR component)
  let effect1 = 0;
  if (t < onset) {
    effect1 = 0.2 * (t / onset);
  } else if (t <= peak1) {
    const progress = (t - onset) / (peak1 - onset);
    effect1 = 0.2 + 0.8 * Math.sin(progress * Math.PI * 0.5);
  } else if (t <= peak2) {
    // Trough between peaks
    const troughProgress = (t - peak1) / (peak2 - peak1);
    const dip = 0.4 * Math.sin(troughProgress * Math.PI);
    effect1 = (1 - dip) * 0.6;
  }

  // Second release (DR component)
  let effect2 = 0;
  const secondOnset = peak1 + (peak2 - peak1) * 0.3;
  if (t >= secondOnset && t <= peak2) {
    const progress = (t - secondOnset) / (peak2 - secondOnset);
    effect2 = 0.9 * Math.sin(progress * Math.PI * 0.5);
  } else if (t > peak2 && t <= duration) {
    const decayProgress = (t - peak2) / (duration - peak2);
    effect2 = 0.9 * Math.exp(-3 * decayProgress);
  }

  return Math.max(effect1, effect2);
}

function ascendingDose(
  t: number,
  onset: number,
  peak: number,
  duration: number
): number {
  if (t < 0) return 0;
  if (t < onset) {
    return 0.2 * (t / onset);
  }
  // Concerta's ascending dose: gradual rise to plateau
  const plateauStart = peak;
  const plateauEnd = duration * 0.65;
  if (t <= plateauStart) {
    const progress = (t - onset) / (plateauStart - onset);
    return 0.2 + 0.6 * progress;
  }
  if (t <= plateauEnd) {
    // Sustained plateau — still slightly rising
    const progress = (t - plateauStart) / (plateauEnd - plateauStart);
    return 0.8 + 0.2 * Math.sin(progress * Math.PI * 0.5);
  }
  // Decline
  const decayProgress = (t - plateauEnd) / (duration - plateauEnd);
  return Math.exp(-2.5 * decayProgress);
}

function gradualRiseSlowDecline(
  t: number,
  onset: number,
  peak: number,
  duration: number
): number {
  if (t < 0) return 0;
  if (t < onset) {
    // Very gradual onset (prodrug conversion)
    const progress = t / onset;
    return 0.15 * progress * progress; // quadratic rise
  }
  if (t <= peak) {
    const progress = (t - onset) / (peak - onset);
    return 0.15 + 0.85 * Math.sin(progress * Math.PI * 0.5);
  }
  // Long, gradual decline (Vyvanse's smooth tail)
  const decayProgress = (t - peak) / (duration - peak);
  return Math.exp(-2 * decayProgress);
}

// -- Phase detection --

export function getCurrentPhase(
  profile: MedicationProfile,
  doseTime: Date,
  currentTime: Date
): PhaseInfo {
  if (profile.curveShape === 'steady_state_buildup') {
    return {
      phase: 'peak_window',
      label: 'Steady-state medication',
      suggestion: 'Take consistently at the same time each day.',
    };
  }

  const onset = profile.onsetMinutes ?? 0;
  const peak = profile.peakMinutes ?? 0;
  const duration = profile.durationMinutes ?? 0;

  const elapsedMinutes = (currentTime.getTime() - doseTime.getTime()) / 60000;

  if (elapsedMinutes < 0) {
    return {
      phase: 'not_taken',
      label: 'Not yet taken',
      suggestion: 'Take when you\'re ready.',
    };
  }

  if (elapsedMinutes < onset) {
    const minutesToPeak = Math.round(peak - elapsedMinutes);
    return {
      phase: 'building_up',
      label: `Building up — peak in about ${minutesToPeak} minutes`,
      suggestion: 'Starting to work. Light tasks for now.',
    };
  }

  if (elapsedMinutes < peak) {
    const minutesToPeak = Math.round(peak - elapsedMinutes);
    return {
      phase: 'approaching_peak',
      label: `Approaching peak — ${minutesToPeak} minutes`,
      suggestion: 'Rising — start lining up your important tasks.',
    };
  }

  // Peak window: from peak to peak + 25% of remaining duration
  const peakWindowEnd = peak + (duration - peak) * 0.25;
  if (elapsedMinutes < peakWindowEnd) {
    return {
      phase: 'peak_window',
      label: 'Peak window',
      suggestion: 'Good time for your hardest task.',
    };
  }

  if (elapsedMinutes < duration) {
    const minutesLeft = Math.round(duration - elapsedMinutes);
    return {
      phase: 'wearing_off',
      label: `Wearing off — about ${minutesLeft} minutes left`,
      suggestion: 'Easier tasks now. Be kind to yourself.',
    };
  }

  return {
    phase: 'worn_off',
    label: 'Worn off',
    suggestion: 'Medication has worn off for today.',
  };
}

// -- Effect level at a point in time --

export function getEffectLevel(
  profile: MedicationProfile,
  doseTime: Date,
  currentTime: Date
): number {
  if (profile.curveShape === 'steady_state_buildup') {
    return 0.7; // Steady-state medications are roughly constant
  }

  const onset = profile.onsetMinutes ?? 0;
  const peak = profile.peakMinutes ?? 0;
  const duration = profile.durationMinutes ?? 0;

  if (duration === 0) return 0;

  const elapsedMinutes = (currentTime.getTime() - doseTime.getTime()) / 60000;

  if (elapsedMinutes < 0 || elapsedMinutes > duration) return 0;

  switch (profile.curveShape) {
    case 'fast_rise_fast_decline':
      return fastRiseFastDecline(elapsedMinutes, onset, peak, duration);
    case 'dual_peak':
      return dualPeak(
        elapsedMinutes,
        onset,
        peak,
        profile.peakTwoMinutes ?? peak + 180,
        duration
      );
    case 'ascending_dose':
      return ascendingDose(elapsedMinutes, onset, peak, duration);
    case 'gradual_rise_slow_decline':
      return gradualRiseSlowDecline(elapsedMinutes, onset, peak, duration);
    default:
      return 0;
  }
}
