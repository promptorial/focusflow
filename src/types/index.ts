// ============================================================
// ADHD Daily Routine Tracker — Core Type Definitions
// ============================================================

// -- Emotion Types --
export type EmotionType =
  | 'calm'
  | 'anxious'
  | 'frustrated'
  | 'sad'
  | 'overwhelmed'
  | 'rejected'
  | 'restless'
  | 'foggy'
  | 'energized'
  | 'content'
  | 'dissociated'
  | 'numb'
  | 'triggered'
  | 'overstimulated'
  | 'irritable'
  | 'guilty'
  | 'hopeful'
  | 'grateful'
  | 'bored';

export const CORE_EMOTIONS: EmotionType[] = [
  'calm', 'anxious', 'frustrated', 'sad', 'overwhelmed',
  'rejected', 'restless', 'foggy', 'energized', 'content',
];

export const EXTENDED_EMOTIONS: EmotionType[] = [
  ...CORE_EMOTIONS,
  'dissociated', 'numb', 'triggered', 'overstimulated',
  'irritable', 'guilty', 'hopeful', 'grateful', 'bored',
];

// -- Routine Types --
export type RoutineType = 'morning' | 'evening' | 'custom' | string;

export type StepStatus = 'pending' | 'in_progress' | 'completed' | 'skipped';

export interface RoutineStep {
  id: string;
  routineId: string;
  title: string;
  estimatedMinutes: number;
  sortOrder: number;
  isOptional: boolean;
}

export interface Routine {
  id: string;
  userId: string;
  name: string;
  type: RoutineType;
  isActive: boolean;
  sortOrder: number;
  steps: RoutineStep[];
  createdAt: string;
  updatedAt: string;
}

export interface RoutineLog {
  id: string;
  routineId: string;
  date: string;
  startedAt: string | null;
  completedAt: string | null;
}

export interface RoutineStepLog {
  id: string;
  routineLogId: string;
  stepId: string;
  status: StepStatus;
  actualMinutes: number | null;
  startedAt: string | null;
  completedAt: string | null;
}

// -- Medication Types --
export type ReleaseType = 'immediate' | 'extended' | 'prodrug' | 'steady_state';
export type MedicationClass = 'methylphenidate' | 'amphetamine' | 'non_stimulant';
export type CurveShape =
  | 'fast_rise_fast_decline'
  | 'dual_peak'
  | 'ascending_dose'
  | 'gradual_rise_slow_decline'
  | 'steady_state_buildup';
export type DoseStatus = 'taken' | 'skipped' | 'not_yet';

export interface MedicationProfile {
  id: string;
  brandName: string;
  genericName: string;
  class: MedicationClass;
  releaseType: ReleaseType;
  onsetMinutes: number | null;
  peakMinutes: number | null;
  durationMinutes: number | null;
  curveShape: CurveShape;
  peakTwoMinutes?: number;
  steadyStateDays?: number;
  dosages: number[];
  aliases?: string[];
  isPRN?: boolean; // As-needed medication
}

export interface Medication {
  id: string;
  userId: string;
  name: string;
  genericName: string;
  dosageMg: number;
  form: string;
  releaseType: ReleaseType;
  curveShape: CurveShape;
  onsetMinutes: number;
  peakMinutes: number;
  peakTwoMinutes?: number;
  durationMinutes: number;
  scheduledTime: string;
  scheduledTimes?: string[]; // For multi-dose: ["08:00", "12:00", "16:00"]
  isActive: boolean;
  isPRN?: boolean;
  isCustom?: boolean;
  createdAt: string;
}

export interface MedicationLog {
  id: string;
  medicationId: string;
  date: string;
  scheduledTime: string; // Which dose slot this log is for
  status: DoseStatus;
  loggedAt: string;
  takenAt: string | null;
  effectiveness: number | null;
  notes: string | null;
}

// -- Timer Types --
export type TimerMode = 'shrinking-disk' | 'linear-bar' | 'color-fill';

export interface TimerSession {
  id: string;
  userId: string;
  taskName: string | null;
  estimatedSeconds: number | null;
  actualSeconds: number;
  mode: 'focus' | 'estimation' | 'routine_step';
  startedAt: string;
  completedAt: string;
}

// -- Task Types --
export type EnergyLevel = 'low' | 'medium' | 'high';
export type TaskUrgency = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'deferred';

export type TaskCategory = 'work' | 'personal' | 'errand' | 'idea' | 'later' | string;
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  userId: string;
  title: string;
  energyLevel: EnergyLevel | null;
  urgency: TaskUrgency | null;
  category: TaskCategory | null;
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: string;
  completedAt: string | null;
}

// -- Emotion Log Types --
export type EmotionContext = 'routine' | 'rsd_sos' | 'check_in' | 'manual';

export interface EmotionLog {
  id: string;
  userId: string;
  emotion: EmotionType;
  triggerText: string | null;
  context: EmotionContext;
  loggedAt: string;
}

// -- Accessibility Types --
export type FontScale = 'default' | 'large' | 'extra_large';
export type FontWeight = 'regular' | 'bold';
export type LineSpacing = 'normal' | 'relaxed' | 'wide';
export type LetterSpacing = 'normal' | 'wide' | 'extra_wide';
export type ColorBlindMode = 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia';
export type DarkMode = 'system' | 'light' | 'dark';
export type HapticFeedback = 'on' | 'off' | 'custom';
export type TapTargetSize = 'normal' | 'large' | 'extra_large';
export type TimerAnnouncement = '30s' | '1min' | '5min' | 'completion_only';

export interface AccessibilitySettings {
  fontScale: FontScale;
  fontWeight: FontWeight;
  dyslexiaFont: boolean;
  lineSpacing: LineSpacing;
  letterSpacing: LetterSpacing;
  highContrast: boolean;
  colorBlindMode: ColorBlindMode;
  darkMode: DarkMode;
  reduceTransparency: boolean;
  monochrome: boolean;
  reduceMotion: boolean;
  reduceComplexity: boolean;
  hapticFeedback: HapticFeedback;
  tapTargetSize: TapTargetSize;
  longPressDelay: number;
  screenReaderOptimised: boolean;
  timerAnnouncementInterval: TimerAnnouncement;
}

// -- Day Mode Types --
export type DayMode = 'weekday' | 'weekend' | 'school' | 'bad_brain_day';

// -- Education Types --
export type EducationStatus = 'not_started' | 'in_progress' | 'completed';

export interface EducationModule {
  id: string;
  title: string;
  description: string;
  isFree: boolean;
  content: EducationCard[];
  takeawayAction: string;
}

export interface EducationCard {
  id: string;
  text: string;
  type: 'info' | 'reflection' | 'action';
}

// -- Initiation Method Types --
export type InitiationMethod =
  | 'dice_roll'
  | 'random_pick'
  | 'five_minute_lie'
  | 'short_list'
  | 'break_it_down';
