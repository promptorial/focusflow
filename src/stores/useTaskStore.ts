import { create } from 'zustand';
import type { Task, TaskStatus, TaskCategory, TaskPriority } from '../types';
import { getDatabase } from '../db/database';
import { generateId, now } from '../utils/id';
import { reportStoreError } from '../services/errorReporting';

interface AddTaskOptions {
  category?: TaskCategory;
  priority?: TaskPriority;
}

interface TaskStoreState {
  tasks: Task[];

  loadTasks: () => void;
  addTask: (title: string, options?: AddTaskOptions) => void;
  completeTask: (taskId: string) => void;
  deferTask: (taskId: string) => void;
  deleteTask: (taskId: string) => void;
  getRandomTask: () => Task | null;
  getPendingTasks: () => Task[];
}

export const useTaskStore = create<TaskStoreState>((set, get) => ({
  tasks: [],

  loadTasks: () => {
    try {
      const db = getDatabase();
      const rows = db.getAllSync<Record<string, any>>(
        `SELECT * FROM tasks WHERE user_id = 'local' AND status IN ('pending', 'in_progress')
         ORDER BY created_at DESC`
      );

      set({
        tasks: rows.map((r) => ({
          id: r.id,
          userId: r.user_id,
          title: r.title,
          energyLevel: r.energy_level,
          urgency: r.urgency,
          category: r.category ?? null,
          priority: (r.priority as TaskPriority) ?? 'medium',
          status: r.status as TaskStatus,
          createdAt: r.created_at,
          completedAt: r.completed_at,
        })),
      });
    } catch (error) {
      reportStoreError(error, 'task', 'loadTasks');
    }
  },

  addTask: (title, options) => {
    try {
      const db = getDatabase();
      const id = generateId();
      const category = options?.category ?? null;
      const priority = options?.priority ?? 'medium';

      db.runSync(
        `INSERT INTO tasks (id, user_id, title, status, category, priority) VALUES (?, ?, ?, 'pending', ?, ?)`,
        [id, 'local', title, category, priority]
      );

      get().loadTasks();
    } catch (error) {
      reportStoreError(error, 'task', 'addTask', { title });
    }
  },

  completeTask: (taskId) => {
    try {
      const db = getDatabase();
      db.runSync(
        `UPDATE tasks SET status = 'completed', completed_at = ? WHERE id = ?`,
        [now(), taskId]
      );
      get().loadTasks();
    } catch (error) {
      reportStoreError(error, 'task', 'completeTask', { taskId });
    }
  },

  deferTask: (taskId) => {
    try {
      const db = getDatabase();
      db.runSync(
        `UPDATE tasks SET status = 'deferred' WHERE id = ?`,
        [taskId]
      );
      get().loadTasks();
    } catch (error) {
      reportStoreError(error, 'task', 'deferTask', { taskId });
    }
  },

  deleteTask: (taskId) => {
    try {
      const db = getDatabase();
      db.runSync('DELETE FROM tasks WHERE id = ?', [taskId]);
      get().loadTasks();
    } catch (error) {
      reportStoreError(error, 'task', 'deleteTask', { taskId });
    }
  },

  getRandomTask: () => {
    const pending = get().getPendingTasks();
    if (pending.length === 0) return null;
    const index = Math.floor(Math.random() * pending.length);
    return pending[index];
  },

  getPendingTasks: () => {
    return get().tasks.filter((t) => t.status === 'pending');
  },
}));
