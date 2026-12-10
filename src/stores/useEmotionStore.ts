import { create } from 'zustand';
import type { EmotionLog, EmotionType, EmotionContext } from '../types';
import { getDatabase } from '../db/database';
import { generateId, today, now } from '../utils/id';
import { reportStoreError } from '../services/errorReporting';

interface EmotionStoreState {
  todayLogs: EmotionLog[];

  logEmotion: (emotion: EmotionType, context: EmotionContext, trigger?: string) => void;
  loadTodayLogs: () => void;
}

export const useEmotionStore = create<EmotionStoreState>((set) => ({
  todayLogs: [],

  logEmotion: (emotion, context, trigger) => {
    try {
      const db = getDatabase();
      const id = generateId();

      db.runSync(
        `INSERT INTO emotion_logs (id, user_id, emotion, trigger_text, context, logged_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id, 'local', emotion, trigger ?? null, context, now()]
      );

      // Reload today's logs
      const todayStr = today();
      const rows = db.getAllSync<Record<string, any>>(
        `SELECT * FROM emotion_logs WHERE user_id = 'local' AND date(logged_at) = ? ORDER BY logged_at DESC`,
        [todayStr]
      );

      set({
        todayLogs: rows.map((r) => ({
          id: r.id,
          userId: r.user_id,
          emotion: r.emotion as EmotionType,
          triggerText: r.trigger_text,
          context: r.context as EmotionContext,
          loggedAt: r.logged_at,
        })),
      });
    } catch (error) {
      reportStoreError(error, 'emotion', 'logEmotion', { emotion, context });
    }
  },

  loadTodayLogs: () => {
    try {
      const db = getDatabase();
      const todayStr = today();
      const rows = db.getAllSync<Record<string, any>>(
        `SELECT * FROM emotion_logs WHERE user_id = 'local' AND date(logged_at) = ? ORDER BY logged_at DESC`,
        [todayStr]
      );

      set({
        todayLogs: rows.map((r) => ({
          id: r.id,
          userId: r.user_id,
          emotion: r.emotion as EmotionType,
          triggerText: r.trigger_text,
          context: r.context as EmotionContext,
          loggedAt: r.logged_at,
        })),
      });
    } catch (error) {
      reportStoreError(error, 'emotion', 'loadTodayLogs');
    }
  },
}));
