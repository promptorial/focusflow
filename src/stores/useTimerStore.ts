import { create } from 'zustand';
import type { TimerMode } from '../types';

interface TimerStoreState {
  isRunning: boolean;
  remainingSeconds: number;
  totalSeconds: number;
  mode: TimerMode;
  taskName: string | null;
  startedAt: number | null;

  startTimer: (seconds: number, mode: TimerMode, taskName?: string) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  resetTimer: () => void;
  tick: () => void;
  setMode: (mode: TimerMode) => void;
}

export const useTimerStore = create<TimerStoreState>((set, get) => ({
  isRunning: false,
  remainingSeconds: 0,
  totalSeconds: 0,
  mode: 'shrinking-disk',
  taskName: null,
  startedAt: null,

  startTimer: (seconds, mode, taskName) => {
    set({
      isRunning: true,
      remainingSeconds: seconds,
      totalSeconds: seconds,
      mode,
      taskName: taskName ?? null,
      startedAt: Date.now(),
    });
  },

  pauseTimer: () => {
    set({ isRunning: false });
  },

  resumeTimer: () => {
    set({ isRunning: true });
  },

  resetTimer: () => {
    set({
      isRunning: false,
      remainingSeconds: 0,
      totalSeconds: 0,
      taskName: null,
      startedAt: null,
    });
  },

  tick: () => {
    const { isRunning, remainingSeconds } = get();
    if (!isRunning) return;

    if (remainingSeconds <= 1) {
      set({ remainingSeconds: 0, isRunning: false });
    } else {
      set({ remainingSeconds: remainingSeconds - 1 });
    }
  },

  setMode: (mode) => {
    set({ mode });
  },
}));
