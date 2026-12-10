// ============================================================
// Education Module Service — Module management and unlock logic
// ============================================================

import { EducationModule } from '../types';

// Module data will be imported from ../data/education-modules once that file exists.
// For now, provide stubs that the data file will fulfill.
let modules: EducationModule[] = [];

export function setModules(data: EducationModule[]): void {
  modules = data;
}

export function getAllModules(): EducationModule[] {
  return modules;
}

export function getModuleById(id: string): EducationModule | null {
  return modules.find((m) => m.id === id) ?? null;
}

export function getFreeModules(): EducationModule[] {
  return modules.filter((m) => m.isFree);
}

export function getPremiumModules(): EducationModule[] {
  return modules.filter((m) => !m.isFree);
}

export function getNextRecommendedModule(completedIds: string[]): EducationModule | null {
  // Recommend the first free module that hasn't been completed
  const nextFree = modules.find(
    (m) => m.isFree && !completedIds.includes(m.id)
  );
  if (nextFree) return nextFree;

  // Then the first premium module that hasn't been completed
  const nextPremium = modules.find(
    (m) => !m.isFree && !completedIds.includes(m.id)
  );
  return nextPremium ?? null;
}

interface UserData {
  routineDaysUsed: number;
  unstuckUsageCount: number;
  moodTrackingDays: number;
  completedModuleIds: string[];
  cycleDaysTracked: number;
  familyProfileCreated: boolean;
  workDayModeActivated: boolean;
}

// Unlock conditions based on the product plan
const UNLOCK_CONDITIONS: Record<string, (data: UserData) => boolean> = {
  'EDU-101': (data) => data.routineDaysUsed >= 7,
  'EDU-102': (data) => data.unstuckUsageCount >= 3,
  'EDU-103': (data) => data.moodTrackingDays >= 14,
  'EDU-104': (data) => hasCompletedCoreModules(data),
  'EDU-105': (data) => hasCompletedCoreModules(data),
  // EDU-106 and EDU-107 are now free — no unlock needed
  'EDU-108': (data) => data.completedModuleIds.includes('EDU-107'),
  'EDU-109': (data) => data.cycleDaysTracked >= 14,
  'EDU-110': (data) => data.familyProfileCreated,
  // EDU-111 is free
  // EDU-112 is free
  'EDU-113': (data) => data.workDayModeActivated,
};

function hasCompletedCoreModules(data: UserData): boolean {
  const coreIds = ['EDU-001', 'EDU-002', 'EDU-003', 'EDU-004', 'EDU-005', 'EDU-006'];
  return coreIds.every((id) => data.completedModuleIds.includes(id));
}

export function checkUnlockConditions(
  moduleId: string,
  userData: UserData
): { unlocked: boolean; reason?: string } {
  const module = getModuleById(moduleId);
  if (!module) return { unlocked: false, reason: 'Module not found.' };

  // Free modules are always unlocked
  if (module.isFree) return { unlocked: true };

  const condition = UNLOCK_CONDITIONS[moduleId];
  if (!condition) {
    // No specific unlock condition defined — available to premium users
    return { unlocked: true };
  }

  const unlocked = condition(userData);
  if (unlocked) return { unlocked: true };

  // Provide a human-readable reason for why it's locked
  const reasons: Record<string, string> = {
    'EDU-101': `Available after 7 days of routine use (${userData.routineDaysUsed}/7 so far).`,
    'EDU-102': `Available after using the Unstuck tools 3 times (${userData.unstuckUsageCount}/3 so far).`,
    'EDU-103': `Available after 14 days of mood tracking (${userData.moodTrackingDays}/14 so far).`,
    'EDU-104': 'Complete all 6 core modules first.',
    'EDU-105': 'Complete all 6 core modules first.',
    'EDU-108': 'Complete "The Late-Diagnosed Guide" first.',
    'EDU-109': `Available after 14 days of cycle tracking (${userData.cycleDaysTracked}/14 so far).`,
    'EDU-110': 'Create a family profile first.',
    'EDU-113': 'Activate work-day mode in settings first.',
  };

  return { unlocked: false, reason: reasons[moduleId] ?? 'Keep using the app to unlock.' };
}
