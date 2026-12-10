import { create } from 'zustand';
import type { Routine, RoutineStep, RoutineLog, RoutineStepLog, StepStatus } from '../types';
import { getDatabase } from '../db/database';
import { generateId, today, now } from '../utils/id';
import { DEFAULT_MORNING_STEPS, DEFAULT_EVENING_STEPS } from '../constants/theme';
import { reportStoreError } from '../services/errorReporting';
import { trackEvent } from '../services/analytics';
import { hapticSuccess, hapticLight, hapticWarning } from '../utils/haptics';

interface RoutineStoreState {
  routines: Routine[];
  todayLogs: Record<string, { log: RoutineLog; stepLogs: RoutineStepLog[] }>;
  activeStepId: string | null;

  loadRoutines: () => void;
  createDefaultRoutines: () => void;
  createRoutine: (name: string, type: string, steps: Array<{ title: string; estimatedMinutes: number }>) => string;
  updateRoutine: (routineId: string, name: string, steps: RoutineStep[]) => void;
  addStep: (routineId: string, title: string, estimatedMinutes: number) => void;
  removeStep: (stepId: string) => void;
  reorderSteps: (routineId: string, stepIds: string[]) => void;
  deleteRoutine: (routineId: string) => void;
  startRoutine: (routineId: string) => void;
  startStep: (stepId: string) => void;
  completeStep: (stepId: string) => void;
  skipStep: (stepId: string) => void;
  getCompletionCount: (routineId: string) => { completed: number; total: number };
}

/**
 * Shared helper: advance from the current step to the next pending step,
 * or mark the routine as complete if this was the last step.
 * Extracted so both completeStep and skipStep use the same logic
 * without skipStep accidentally overwriting the skipped status.
 */
function _advanceToNextStep(
  get: () => RoutineStoreState,
  set: (partial: Partial<RoutineStoreState>) => void,
  currentStepId: string,
  timestamp: string,
): void {
  const db = getDatabase();
  const todayStr = today();
  const state = get();

  for (const routine of state.routines) {
    const stepIndex = routine.steps.findIndex((s) => s.id === currentStepId);
    if (stepIndex < 0) continue;

    if (stepIndex < routine.steps.length - 1) {
      const nextStep = routine.steps[stepIndex + 1];
      set({ activeStepId: nextStep.id });
      db.runSync(
        `UPDATE routine_step_logs SET status = 'in_progress', started_at = ?
         WHERE step_id = ? AND status = 'pending' AND routine_log_id IN (
           SELECT id FROM routine_logs WHERE date = ?
         )`,
        [now(), nextStep.id, todayStr]
      );
    } else {
      // Last step — mark routine as complete
      set({ activeStepId: null });
      db.runSync(
        `UPDATE routine_logs SET completed_at = ? WHERE routine_id = ? AND date = ?`,
        [timestamp, routine.id, todayStr]
      );
    }
    break;
  }
}

export const useRoutineStore = create<RoutineStoreState>((set, get) => ({
  routines: [],
  todayLogs: {},
  activeStepId: null,

  loadRoutines: () => {
    try {
      const db = getDatabase();
      const routineRows = db.getAllSync<Record<string, any>>(
        'SELECT * FROM routines WHERE is_active = 1 ORDER BY sort_order'
      );

      const routines: Routine[] = routineRows.map((r) => {
        const steps = db.getAllSync<Record<string, any>>(
          'SELECT * FROM routine_steps WHERE routine_id = ? ORDER BY sort_order',
          [r.id]
        );
        return {
          id: r.id,
          userId: r.user_id,
          name: r.name,
          type: r.type,
          isActive: r.is_active === 1,
          sortOrder: r.sort_order,
          steps: steps.map((s) => ({
            id: s.id,
            routineId: s.routine_id,
            title: s.title,
            estimatedMinutes: s.estimated_minutes,
            sortOrder: s.sort_order,
            isOptional: s.is_optional === 1,
          })),
          createdAt: r.created_at,
          updatedAt: r.updated_at,
        };
      });

      // Load today's logs
      const todayStr = today();
      const todayLogs: Record<string, { log: RoutineLog; stepLogs: RoutineStepLog[] }> = {};

      for (const routine of routines) {
        const logRow = db.getFirstSync<Record<string, any>>(
          'SELECT * FROM routine_logs WHERE routine_id = ? AND date = ?',
          [routine.id, todayStr]
        );
        if (logRow) {
          const stepLogRows = db.getAllSync<Record<string, any>>(
            'SELECT * FROM routine_step_logs WHERE routine_log_id = ?',
            [logRow.id]
          );
          todayLogs[routine.id] = {
            log: {
              id: logRow.id,
              routineId: logRow.routine_id,
              date: logRow.date,
              startedAt: logRow.started_at,
              completedAt: logRow.completed_at,
            },
            stepLogs: stepLogRows.map((sl) => ({
              id: sl.id,
              routineLogId: sl.routine_log_id,
              stepId: sl.step_id,
              status: sl.status as StepStatus,
              actualMinutes: sl.actual_minutes,
              startedAt: sl.started_at,
              completedAt: sl.completed_at,
            })),
          };
        }
      }

      set({ routines, todayLogs });
    } catch (error) {
      reportStoreError(error, 'routine', 'loadRoutines');
    }
  },

  createDefaultRoutines: () => {
    const db = getDatabase();
    const userId = 'local';

    // Morning routine
    const morningId = generateId();
    db.runSync(
      'INSERT INTO routines (id, user_id, name, type, sort_order) VALUES (?, ?, ?, ?, ?)',
      [morningId, userId, 'Morning Routine', 'morning', 0]
    );
    DEFAULT_MORNING_STEPS.forEach((step, i) => {
      db.runSync(
        'INSERT INTO routine_steps (id, routine_id, title, estimated_minutes, sort_order) VALUES (?, ?, ?, ?, ?)',
        [generateId(), morningId, step.title, step.estimatedMinutes, i]
      );
    });

    // Evening routine
    const eveningId = generateId();
    db.runSync(
      'INSERT INTO routines (id, user_id, name, type, sort_order) VALUES (?, ?, ?, ?, ?)',
      [eveningId, userId, 'Evening Routine', 'evening', 1]
    );
    DEFAULT_EVENING_STEPS.forEach((step, i) => {
      db.runSync(
        'INSERT INTO routine_steps (id, routine_id, title, estimated_minutes, sort_order) VALUES (?, ?, ?, ?, ?)',
        [generateId(), eveningId, step.title, step.estimatedMinutes, i]
      );
    });

    get().loadRoutines();
  },

  createRoutine: (name, type, steps) => {
    try {
      const db = getDatabase();
      const routineId = generateId();
      const userId = 'local';
      const maxOrder = get().routines.length;

      db.runSync(
        'INSERT INTO routines (id, user_id, name, type, sort_order) VALUES (?, ?, ?, ?, ?)',
        [routineId, userId, name, type, maxOrder]
      );

      steps.forEach((step, i) => {
        db.runSync(
          'INSERT INTO routine_steps (id, routine_id, title, estimated_minutes, sort_order) VALUES (?, ?, ?, ?, ?)',
          [generateId(), routineId, step.title, step.estimatedMinutes, i]
        );
      });

      get().loadRoutines();
      return routineId;
    } catch (error) {
      reportStoreError(error, 'routine', 'createRoutine', { name, type });
      return '';
    }
  },

  updateRoutine: (routineId, name, steps) => {
    try {
      const db = getDatabase();
      db.runSync(
        `UPDATE routines SET name = ?, updated_at = ? WHERE id = ?`,
        [name, now(), routineId]
      );

      // Delete existing steps and re-insert
      db.runSync('DELETE FROM routine_steps WHERE routine_id = ?', [routineId]);
      steps.forEach((step, i) => {
        db.runSync(
          'INSERT INTO routine_steps (id, routine_id, title, estimated_minutes, sort_order, is_optional) VALUES (?, ?, ?, ?, ?, ?)',
          [step.id || generateId(), routineId, step.title, step.estimatedMinutes, i, step.isOptional ? 1 : 0]
        );
      });

      get().loadRoutines();
    } catch (error) {
      reportStoreError(error, 'routine', 'updateRoutine', { routineId });
    }
  },

  addStep: (routineId, title, estimatedMinutes) => {
    try {
      const db = getDatabase();
      const routine = get().routines.find((r) => r.id === routineId);
      const sortOrder = routine ? routine.steps.length : 0;

      db.runSync(
        'INSERT INTO routine_steps (id, routine_id, title, estimated_minutes, sort_order) VALUES (?, ?, ?, ?, ?)',
        [generateId(), routineId, title, estimatedMinutes, sortOrder]
      );
      db.runSync('UPDATE routines SET updated_at = ? WHERE id = ?', [now(), routineId]);
      get().loadRoutines();
    } catch (error) {
      reportStoreError(error, 'routine', 'addStep', { routineId, title });
    }
  },

  removeStep: (stepId) => {
    try {
      const db = getDatabase();
      db.runSync('DELETE FROM routine_steps WHERE id = ?', [stepId]);
      get().loadRoutines();
    } catch (error) {
      reportStoreError(error, 'routine', 'removeStep', { stepId });
    }
  },

  reorderSteps: (routineId, stepIds) => {
    try {
      const db = getDatabase();
      stepIds.forEach((id, i) => {
        db.runSync('UPDATE routine_steps SET sort_order = ? WHERE id = ?', [i, id]);
      });
      db.runSync('UPDATE routines SET updated_at = ? WHERE id = ?', [now(), routineId]);
      get().loadRoutines();
    } catch (error) {
      reportStoreError(error, 'routine', 'reorderSteps', { routineId });
    }
  },

  deleteRoutine: (routineId) => {
    try {
      const db = getDatabase();
      db.runSync('DELETE FROM routine_steps WHERE routine_id = ?', [routineId]);
      db.runSync('DELETE FROM routines WHERE id = ?', [routineId]);
      get().loadRoutines();
    } catch (error) {
      reportStoreError(error, 'routine', 'deleteRoutine', { routineId });
    }
  },

  startRoutine: (routineId) => {
    const db = getDatabase();
    const todayStr = today();
    const routine = get().routines.find((r) => r.id === routineId);
    if (!routine) return;

    const existing = db.getFirstSync<Record<string, any>>(
      'SELECT id FROM routine_logs WHERE routine_id = ? AND date = ?',
      [routineId, todayStr]
    );
    if (existing) return; // already started today

    const logId = generateId();
    db.runSync(
      'INSERT INTO routine_logs (id, routine_id, date, started_at) VALUES (?, ?, ?, ?)',
      [logId, routineId, todayStr, now()]
    );

    for (const step of routine.steps) {
      db.runSync(
        'INSERT INTO routine_step_logs (id, routine_log_id, step_id, status) VALUES (?, ?, ?, ?)',
        [generateId(), logId, step.id, 'pending']
      );
    }

    // Auto-start first step
    const firstStep = routine.steps[0];
    if (firstStep) {
      set({ activeStepId: firstStep.id });
      db.runSync(
        `UPDATE routine_step_logs SET status = 'in_progress', started_at = ?
         WHERE routine_log_id = ? AND step_id = ?`,
        [now(), logId, firstStep.id]
      );
    }

    get().loadRoutines();
  },

  startStep: (stepId) => {
    hapticLight();
    set({ activeStepId: stepId });
    const db = getDatabase();
    const todayStr = today();

    // Find the step log for today
    db.runSync(
      `UPDATE routine_step_logs SET status = 'in_progress', started_at = ?
       WHERE step_id = ? AND routine_log_id IN (
         SELECT id FROM routine_logs WHERE date = ?
       )`,
      [now(), stepId, todayStr]
    );

    get().loadRoutines();
  },

  completeStep: (stepId) => {
    hapticSuccess();
    trackEvent('routine_step_completed');
    const db = getDatabase();
    const todayStr = today();
    const completedAt = now();

    db.runSync(
      `UPDATE routine_step_logs SET status = 'completed', completed_at = ?,
       actual_minutes = CASE
         WHEN started_at IS NOT NULL THEN ROUND((julianday(?) - julianday(started_at)) * 1440, 1)
         ELSE NULL
       END
       WHERE step_id = ? AND routine_log_id IN (
         SELECT id FROM routine_logs WHERE date = ?
       )`,
      [completedAt, completedAt, stepId, todayStr]
    );

    // Advance to the next pending step
    _advanceToNextStep(get, set, stepId, completedAt);
    get().loadRoutines();
  },

  skipStep: (stepId) => {
    hapticWarning();
    trackEvent('routine_step_skipped');
    const db = getDatabase();
    const todayStr = today();
    const skippedAt = now();

    db.runSync(
      `UPDATE routine_step_logs SET status = 'skipped', completed_at = ?
       WHERE step_id = ? AND routine_log_id IN (
         SELECT id FROM routine_logs WHERE date = ?
       )`,
      [skippedAt, stepId, todayStr]
    );

    // Advance to the next pending step (without overwriting skip status)
    _advanceToNextStep(get, set, stepId, skippedAt);
    get().loadRoutines();
  },

  getCompletionCount: (routineId) => {
    const todayData = get().todayLogs[routineId];
    if (!todayData) return { completed: 0, total: 0 };
    const completed = todayData.stepLogs.filter(
      (sl) => sl.status === 'completed'
    ).length;
    return { completed, total: todayData.stepLogs.length };
  },
}));
