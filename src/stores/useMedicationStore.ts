import { create } from 'zustand';
import type { Medication, MedicationLog, DoseStatus, MedicationProfile, CurveShape } from '../types';
import { getDatabase } from '../db/database';
import { generateId, today, now } from '../utils/id';
import { reportStoreError } from '../services/errorReporting';
import { trackEvent } from '../services/analytics';
import { hapticSuccess, hapticWarning } from '../utils/haptics';
import medicationsData from '../data/medications.json';

interface MedicationStoreState {
  medications: Medication[];
  todayLogs: MedicationLog[];

  loadMedications: () => void;
  addMedication: (
    profileId: string,
    dosageMg: number,
    scheduledTime: string,
    additionalTimes?: string[]
  ) => void;
  addCustomMedication: (
    name: string,
    dosageMg: number,
    scheduledTime: string,
    curveShape?: CurveShape,
    additionalTimes?: string[]
  ) => void;
  logDose: (medicationId: string, status: DoseStatus, scheduledTime?: string) => void;
  resetDoseStatus: (medicationId: string, scheduledTime?: string) => void;
  getTodayStatus: (medicationId: string, scheduledTime?: string) => DoseStatus | null;
  getMedicationProfile: (genericName: string) => MedicationProfile | undefined;
  getCurveData: (
    medicationId: string
  ) => { phase: string; minutesSinceDose: number; peakMinutes: number; durationMinutes: number } | null;
  searchMedications: (query: string) => MedicationProfile[];
}

export const useMedicationStore = create<MedicationStoreState>((set, get) => ({
  medications: [],
  todayLogs: [],

  loadMedications: () => {
    try {
      const db = getDatabase();
      const medRows = db.getAllSync<Record<string, any>>(
        'SELECT * FROM medications WHERE is_active = 1 ORDER BY scheduled_time'
      );

      const medications: Medication[] = medRows.map((m) => ({
        id: m.id,
        userId: m.user_id,
        name: m.name,
        genericName: m.generic_name,
        dosageMg: m.dosage_mg,
        form: m.form,
        releaseType: m.release_type,
        curveShape: (m.curve_shape || 'fast_rise_fast_decline') as CurveShape,
        onsetMinutes: m.onset_minutes,
        peakMinutes: m.peak_minutes,
        peakTwoMinutes: m.peak_two_minutes ?? undefined,
        durationMinutes: m.duration_minutes,
        scheduledTime: m.scheduled_time,
        scheduledTimes: m.scheduled_times ? JSON.parse(m.scheduled_times) : undefined,
        isActive: m.is_active === 1,
        isPRN: m.is_prn === 1,
        isCustom: m.is_custom === 1,
        createdAt: m.created_at,
      }));

      const todayStr = today();
      const logRows = db.getAllSync<Record<string, any>>(
        `SELECT * FROM medication_logs WHERE date = ? AND medication_id IN (
          SELECT id FROM medications WHERE is_active = 1
        )`,
        [todayStr]
      );

      const todayLogs: MedicationLog[] = logRows.map((l) => ({
        id: l.id,
        medicationId: l.medication_id,
        date: l.date,
        scheduledTime: l.scheduled_time || '08:00',
        status: l.status as DoseStatus,
        loggedAt: l.logged_at,
        takenAt: l.taken_at,
        effectiveness: l.effectiveness,
        notes: l.notes,
      }));

      set({ medications, todayLogs });
    } catch (error) {
      reportStoreError(error, 'medication', 'loadMedications');
    }
  },

  addMedication: (profileId, dosageMg, scheduledTime, additionalTimes) => {
    const profile = (medicationsData.medications as MedicationProfile[]).find(
      (m) => m.id === profileId
    );
    if (!profile) return;

    try {
      const db = getDatabase();
      const id = generateId();
      const allTimes = additionalTimes
        ? [scheduledTime, ...additionalTimes]
        : undefined;

      db.runSync(
        `INSERT INTO medications (id, user_id, name, generic_name, dosage_mg, form, release_type,
          curve_shape, onset_minutes, peak_minutes, peak_two_minutes, duration_minutes,
          scheduled_time, scheduled_times, is_prn, is_custom)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          'local',
          `${profile.brandName} ${dosageMg}mg`,
          profile.genericName,
          dosageMg,
          'capsule',
          profile.releaseType,
          profile.curveShape,
          profile.onsetMinutes ?? 0,
          profile.peakMinutes ?? 0,
          profile.peakTwoMinutes ?? null,
          profile.durationMinutes ?? 0,
          scheduledTime,
          allTimes ? JSON.stringify(allTimes) : null,
          profile.isPRN ? 1 : 0,
          0,
        ]
      );

      get().loadMedications();
    } catch (error) {
      reportStoreError(error, 'medication', 'addMedication', { profileId, dosageMg });
    }
  },

  addCustomMedication: (name, dosageMg, scheduledTime, curveShape, additionalTimes) => {
    try {
      const db = getDatabase();
      const id = generateId();
      const allTimes = additionalTimes
        ? [scheduledTime, ...additionalTimes]
        : undefined;

      db.runSync(
        `INSERT INTO medications (id, user_id, name, generic_name, dosage_mg, form, release_type,
          curve_shape, onset_minutes, peak_minutes, duration_minutes,
          scheduled_time, scheduled_times, is_custom)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          'local',
          `${name} ${dosageMg}mg`,
          name.toLowerCase(),
          dosageMg,
          'pill',
          'immediate',
          curveShape || 'fast_rise_fast_decline',
          30,
          60,
          240,
          scheduledTime,
          allTimes ? JSON.stringify(allTimes) : null,
          1,
        ]
      );

      get().loadMedications();
    } catch (error) {
      reportStoreError(error, 'medication', 'addCustomMedication', { name, dosageMg });
    }
  },

  logDose: (medicationId, status, scheduledTime) => {
    if (status === 'taken') {
      hapticSuccess();
      trackEvent('dose_logged');
    } else {
      hapticWarning();
      trackEvent('dose_skipped');
    }
    try {
      const db = getDatabase();
      const todayStr = today();
      const id = generateId();
      const med = get().medications.find((m) => m.id === medicationId);
      const timeSlot = scheduledTime || med?.scheduledTime || '08:00';

      db.runSync(
        `INSERT OR REPLACE INTO medication_logs (id, medication_id, date, scheduled_time, status, logged_at, taken_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          medicationId,
          todayStr,
          timeSlot,
          status,
          now(),
          status === 'taken' ? now() : null,
        ]
      );

      get().loadMedications();
    } catch (error) {
      reportStoreError(error, 'medication', 'logDose', { medicationId, status });
    }
  },

  resetDoseStatus: (medicationId, scheduledTime) => {
    try {
      const db = getDatabase();
      const todayStr = today();
      const med = get().medications.find((m) => m.id === medicationId);
      const timeSlot = scheduledTime || med?.scheduledTime || '08:00';

      db.runSync(
        `DELETE FROM medication_logs WHERE medication_id = ? AND date = ? AND scheduled_time = ?`,
        [medicationId, todayStr, timeSlot]
      );

      get().loadMedications();
    } catch (error) {
      reportStoreError(error, 'medication', 'resetDoseStatus', { medicationId });
    }
  },

  getTodayStatus: (medicationId, scheduledTime) => {
    const med = get().medications.find((m) => m.id === medicationId);
    const timeSlot = scheduledTime || med?.scheduledTime || '08:00';
    const log = get().todayLogs.find(
      (l) => l.medicationId === medicationId && l.scheduledTime === timeSlot
    );
    return log ? log.status : null;
  },

  getMedicationProfile: (genericName) => {
    return (medicationsData.medications as MedicationProfile[]).find(
      (m) => m.genericName === genericName
    );
  },

  getCurveData: (medicationId) => {
    const med = get().medications.find((m) => m.id === medicationId);
    const log = get().todayLogs.find(
      (l) => l.medicationId === medicationId && l.status === 'taken' && l.takenAt
    );
    if (!med || !log || !log.takenAt) return null;

    const takenTime = new Date(log.takenAt).getTime();
    const currentTime = Date.now();
    const minutesSinceDose = (currentTime - takenTime) / 60000;

    let phase: string;
    if (minutesSinceDose < med.onsetMinutes) {
      phase = 'building_up';
    } else if (minutesSinceDose < med.peakMinutes) {
      phase = 'rising';
    } else if (minutesSinceDose < med.peakMinutes + 60) {
      phase = 'peak';
    } else if (minutesSinceDose < med.durationMinutes) {
      phase = 'wearing_off';
    } else {
      phase = 'worn_off';
    }

    return {
      phase,
      minutesSinceDose,
      peakMinutes: med.peakMinutes,
      durationMinutes: med.durationMinutes,
    };
  },

  searchMedications: (query: string): MedicationProfile[] => {
    const q = query.toLowerCase().trim();
    if (!q) return medicationsData.medications as MedicationProfile[];

    return (medicationsData.medications as MedicationProfile[]).filter((m) => {
      if (m.brandName.toLowerCase().includes(q)) return true;
      if (m.genericName.toLowerCase().includes(q)) return true;
      if (m.aliases && m.aliases.some((a: string) => a.toLowerCase().includes(q))) return true;
      return false;
    });
  },
}));
