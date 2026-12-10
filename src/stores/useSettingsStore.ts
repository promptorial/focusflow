import { create } from 'zustand';
import type { DayMode } from '../types';

const DEFAULT_TAB_ORDER = ['my-day', 'meds', 'time', 'check-in', 'unstuck'];
const DEFAULT_TAB_LABELS: Record<string, string> = {
  'my-day': 'My Day',
  'meds': 'Meds',
  'time': 'Time',
  'check-in': 'Check-In',
  'unstuck': 'Unstuck',
};

interface SettingsState {
  onboardingComplete: boolean;
  preferredTheme: 'system' | 'light' | 'dark';
  isPremium: boolean;
  dayMode: DayMode;
  tabOrder: string[];
  tabLabels: Record<string, string>;
  hiddenTabs: string[];

  setOnboardingComplete: (complete: boolean) => void;
  setPreferredTheme: (theme: 'system' | 'light' | 'dark') => void;
  togglePremium: () => void;
  setDayMode: (mode: DayMode) => void;
  setTabOrder: (order: string[]) => void;
  setTabLabel: (tabId: string, label: string) => void;
  toggleTabVisibility: (tabId: string) => void;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  onboardingComplete: false,
  preferredTheme: 'system',
  isPremium: false,
  dayMode: 'weekday',
  tabOrder: DEFAULT_TAB_ORDER,
  tabLabels: { ...DEFAULT_TAB_LABELS },
  hiddenTabs: [],

  setOnboardingComplete: (complete) => set({ onboardingComplete: complete }),

  setPreferredTheme: (theme) => set({ preferredTheme: theme }),

  togglePremium: () => set((state) => ({ isPremium: !state.isPremium })),

  setDayMode: (mode) => set({ dayMode: mode }),

  setTabOrder: (order) => set({ tabOrder: order }),

  setTabLabel: (tabId, label) =>
    set((state) => ({
      tabLabels: { ...state.tabLabels, [tabId]: label },
    })),

  toggleTabVisibility: (tabId) =>
    set((state) => {
      const isHidden = state.hiddenTabs.includes(tabId);
      const visibleCount = state.tabOrder.length - state.hiddenTabs.length;

      // Prevent hiding if only 2 tabs remain visible
      if (!isHidden && visibleCount <= 2) return state;

      return {
        hiddenTabs: isHidden
          ? state.hiddenTabs.filter((id) => id !== tabId)
          : [...state.hiddenTabs, tabId],
      };
    }),
}));
