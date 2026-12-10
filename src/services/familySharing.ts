import AsyncStorage from '@react-native-async-storage/async-storage';
import { generateId } from '../utils/id';

export interface FamilyMember {
  id: string;
  name: string;
  relationship: 'partner' | 'parent' | 'child' | 'therapist' | 'coach' | 'other';
  email?: string;
  shareRoutines: boolean;
  shareMedications: boolean;
  shareEmotions: boolean;
  shareInsights: boolean;
  inviteCode?: string;
  status: 'pending' | 'active' | 'revoked';
  createdAt: string;
}

const FAMILY_KEY = 'family_members';

export async function getFamilyMembers(): Promise<FamilyMember[]> {
  try {
    const stored = await AsyncStorage.getItem(FAMILY_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export async function addFamilyMember(
  name: string,
  relationship: FamilyMember['relationship'],
  sharing: { routines: boolean; medications: boolean; emotions: boolean; insights: boolean }
): Promise<FamilyMember> {
  const members = await getFamilyMembers();
  const member: FamilyMember = {
    id: generateId(),
    name,
    relationship,
    shareRoutines: sharing.routines,
    shareMedications: sharing.medications,
    shareEmotions: sharing.emotions,
    shareInsights: sharing.insights,
    inviteCode: generateId().substring(0, 8).toUpperCase(),
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  members.push(member);
  await AsyncStorage.setItem(FAMILY_KEY, JSON.stringify(members));
  return member;
}

export async function updateFamilyMember(id: string, updates: Partial<FamilyMember>): Promise<void> {
  const members = await getFamilyMembers();
  const index = members.findIndex(m => m.id === id);
  if (index >= 0) {
    members[index] = { ...members[index], ...updates };
    await AsyncStorage.setItem(FAMILY_KEY, JSON.stringify(members));
  }
}

export async function removeFamilyMember(id: string): Promise<void> {
  const members = await getFamilyMembers();
  const filtered = members.filter(m => m.id !== id);
  await AsyncStorage.setItem(FAMILY_KEY, JSON.stringify(filtered));
}

export function getRelationshipLabel(rel: FamilyMember['relationship']): string {
  const labels: Record<string, string> = {
    partner: 'Partner / Spouse',
    parent: 'Parent',
    child: 'Child',
    therapist: 'Therapist',
    coach: 'ADHD Coach',
    other: 'Other',
  };
  return labels[rel] || rel;
}
