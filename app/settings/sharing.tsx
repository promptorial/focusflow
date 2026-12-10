import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Switch,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../src/constants/theme';
import ComingSoonGate from '../../src/components/ui/ComingSoonGate';
import {
  FamilyMember,
  getFamilyMembers,
  addFamilyMember,
  updateFamilyMember,
  removeFamilyMember,
  getRelationshipLabel,
} from '../../src/services/familySharing';

// TODO: Remove this gate once the sharing backend is live.
// The sharing feature requires a server for generating share links,
// syncing data between devices, and managing family profiles.
const SHARING_BACKEND_READY = false;

const RELATIONSHIPS: FamilyMember['relationship'][] = ['partner', 'parent', 'child', 'therapist', 'coach', 'other'];

export default function SharingScreen() {
  if (!SHARING_BACKEND_READY) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.light.bgPrimary }}>
        <ComingSoonGate
          featureName="Family & Partner Sharing"
          description="Share your routines, medication logs, and insights with family members, partners, or your therapist. We're building the secure sync layer to make this happen."
          emoji="👨‍👩‍👧‍👦"
        />
      </SafeAreaView>
    );
  }

  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRelationship, setNewRelationship] = useState<FamilyMember['relationship']>('partner');
  const [shareRoutines, setShareRoutines] = useState(true);
  const [shareMeds, setShareMeds] = useState(false);
  const [shareEmotions, setShareEmotions] = useState(false);
  const [shareInsights, setShareInsights] = useState(true);

  useEffect(() => {
    loadMembers();
  }, []);

  const loadMembers = async () => {
    const m = await getFamilyMembers();
    setMembers(m);
  };

  const handleAdd = async () => {
    if (!newName.trim()) return;
    await addFamilyMember(newName.trim(), newRelationship, {
      routines: shareRoutines,
      medications: shareMeds,
      emotions: shareEmotions,
      insights: shareInsights,
    });
    setShowAddModal(false);
    setNewName('');
    setNewRelationship('partner');
    setShareRoutines(true);
    setShareMeds(false);
    setShareEmotions(false);
    setShareInsights(true);
    loadMembers();
  };

  const handleRemove = async (id: string, name: string) => {
    Alert.alert(
      'Remove person',
      `Remove ${name} from your sharing list?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            await removeFamilyMember(id);
            loadMembers();
          },
        },
      ]
    );
  };

  const toggleMemberSharing = async (id: string, field: keyof FamilyMember, value: boolean) => {
    await updateFamilyMember(id, { [field]: value });
    loadMembers();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} accessibilityLabel="Go back">
          <Text style={styles.backText}>{'←'} Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Sharing</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Intro */}
        <Text style={styles.intro}>
          Share parts of your data with people who support you. You control exactly what each person can see.
        </Text>

        {/* Members list */}
        {members.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>{'🤝'}</Text>
            <Text style={styles.emptyTitle}>No one added yet</Text>
            <Text style={styles.emptyText}>
              Add a partner, parent, therapist, or coach to share your progress with them.
            </Text>
          </View>
        ) : (
          members.map((member) => (
            <View key={member.id} style={styles.memberCard}>
              <View style={styles.memberHeader}>
                <View>
                  <Text style={styles.memberName}>{member.name}</Text>
                  <Text style={styles.memberRole}>{getRelationshipLabel(member.relationship)}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => handleRemove(member.id, member.name)}
                  accessibilityLabel={`Remove ${member.name}`}
                >
                  <Text style={styles.removeText}>Remove</Text>
                </TouchableOpacity>
              </View>

              {member.inviteCode && (
                <View style={styles.inviteRow}>
                  <Text style={styles.inviteLabel}>Invite code:</Text>
                  <Text style={styles.inviteCode}>{member.inviteCode}</Text>
                </View>
              )}

              <View style={styles.sharingToggles}>
                <View style={styles.toggleRow}>
                  <Text style={styles.toggleLabel}>Routines</Text>
                  <Switch
                    value={member.shareRoutines}
                    onValueChange={(v) => toggleMemberSharing(member.id, 'shareRoutines', v)}
                    trackColor={{ false: COLORS.light.border, true: COLORS.light.accentPrimary }}
                  />
                </View>
                <View style={styles.toggleRow}>
                  <Text style={styles.toggleLabel}>Medications</Text>
                  <Switch
                    value={member.shareMedications}
                    onValueChange={(v) => toggleMemberSharing(member.id, 'shareMedications', v)}
                    trackColor={{ false: COLORS.light.border, true: COLORS.light.accentPrimary }}
                  />
                </View>
                <View style={styles.toggleRow}>
                  <Text style={styles.toggleLabel}>Emotions</Text>
                  <Switch
                    value={member.shareEmotions}
                    onValueChange={(v) => toggleMemberSharing(member.id, 'shareEmotions', v)}
                    trackColor={{ false: COLORS.light.border, true: COLORS.light.accentPrimary }}
                  />
                </View>
                <View style={styles.toggleRow}>
                  <Text style={styles.toggleLabel}>Weekly Insights</Text>
                  <Switch
                    value={member.shareInsights}
                    onValueChange={(v) => toggleMemberSharing(member.id, 'shareInsights', v)}
                    trackColor={{ false: COLORS.light.border, true: COLORS.light.accentPrimary }}
                  />
                </View>
              </View>
            </View>
          ))
        )}

        {/* Add person button */}
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddModal(true)}
          accessibilityLabel="Add a person to share with"
        >
          <Text style={styles.addButtonText}>+ Add Person</Text>
        </TouchableOpacity>

        {/* Export link */}
        <TouchableOpacity
          style={styles.exportLink}
          onPress={() => router.push('/settings/export')}
          accessibilityLabel="Export data"
        >
          <Text style={styles.exportLinkText}>
            Want to send a data file instead? Go to Export Data {'→'}
          </Text>
        </TouchableOpacity>

        {/* Cloud sync note */}
        <View style={styles.noteCard}>
          <Text style={styles.noteText}>
            Sharing currently prepares data you can export and send. Cloud-based live sharing is coming soon.
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Add person modal */}
      <Modal visible={showAddModal} transparent animationType="fade" onRequestClose={() => setShowAddModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add a person</Text>

            <Text style={styles.inputLabel}>Name</Text>
            <TextInput
              style={styles.textInput}
              value={newName}
              onChangeText={setNewName}
              placeholder="Their name"
              placeholderTextColor={COLORS.light.textMuted}
              accessibilityLabel="Person name"
            />

            <Text style={styles.inputLabel}>Relationship</Text>
            <View style={styles.relGrid}>
              {RELATIONSHIPS.map((rel) => (
                <TouchableOpacity
                  key={rel}
                  style={[styles.relChip, newRelationship === rel && styles.relChipActive]}
                  onPress={() => setNewRelationship(rel)}
                  accessibilityLabel={getRelationshipLabel(rel)}
                  accessibilityState={{ selected: newRelationship === rel }}
                >
                  <Text style={[styles.relChipText, newRelationship === rel && styles.relChipTextActive]}>
                    {getRelationshipLabel(rel)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputLabel}>What to share</Text>
            <View style={styles.shareToggles}>
              <View style={styles.toggleRow}>
                <Text style={styles.toggleLabel}>Routines</Text>
                <Switch value={shareRoutines} onValueChange={setShareRoutines} trackColor={{ false: COLORS.light.border, true: COLORS.light.accentPrimary }} />
              </View>
              <View style={styles.toggleRow}>
                <Text style={styles.toggleLabel}>Medications</Text>
                <Switch value={shareMeds} onValueChange={setShareMeds} trackColor={{ false: COLORS.light.border, true: COLORS.light.accentPrimary }} />
              </View>
              <View style={styles.toggleRow}>
                <Text style={styles.toggleLabel}>Emotions</Text>
                <Switch value={shareEmotions} onValueChange={setShareEmotions} trackColor={{ false: COLORS.light.border, true: COLORS.light.accentPrimary }} />
              </View>
              <View style={styles.toggleRow}>
                <Text style={styles.toggleLabel}>Weekly Insights</Text>
                <Switch value={shareInsights} onValueChange={setShareInsights} trackColor={{ false: COLORS.light.border, true: COLORS.light.accentPrimary }} />
              </View>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setShowAddModal(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveButton, !newName.trim() && { opacity: 0.5 }]}
                onPress={handleAdd}
                disabled={!newName.trim()}
              >
                <Text style={styles.saveText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.light.bgPrimary },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md },
  backText: { fontSize: FONT_SIZES.default.body, color: COLORS.light.accentPrimary },
  headerTitle: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary },
  scrollContent: { paddingHorizontal: SPACING.lg },
  intro: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textSecondary, lineHeight: 22, marginBottom: SPACING.xl },
  // Empty state
  emptyCard: { backgroundColor: COLORS.light.cardBg, borderRadius: BORDER_RADIUS.xl, padding: SPACING.xxl, alignItems: 'center', marginBottom: SPACING.xl },
  emptyEmoji: { fontSize: 48, marginBottom: SPACING.md },
  emptyTitle: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary, marginBottom: SPACING.sm },
  emptyText: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textSecondary, textAlign: 'center', lineHeight: 22 },
  // Member card
  memberCard: { backgroundColor: COLORS.light.cardBg, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, marginBottom: SPACING.md },
  memberHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: SPACING.md },
  memberName: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary },
  memberRole: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, marginTop: 2 },
  removeText: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textMuted },
  inviteRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.md, backgroundColor: COLORS.light.bgSecondary, borderRadius: BORDER_RADIUS.md, padding: SPACING.sm },
  inviteLabel: { fontSize: FONT_SIZES.default.caption, color: COLORS.light.textMuted },
  inviteCode: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.bold, color: COLORS.light.accentPrimary, fontFamily: 'monospace' },
  sharingToggles: { borderTopWidth: 1, borderTopColor: COLORS.light.border, paddingTop: SPACING.sm },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: SPACING.xs },
  toggleLabel: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textPrimary },
  // Add button
  addButton: { backgroundColor: COLORS.light.accentPrimary, borderRadius: BORDER_RADIUS.lg, paddingVertical: SPACING.lg, alignItems: 'center', marginBottom: SPACING.lg, minHeight: 52, justifyContent: 'center' },
  addButtonText: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.semibold, color: '#FFFFFF' },
  // Export link
  exportLink: { marginBottom: SPACING.lg },
  exportLinkText: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.accentPrimary, textAlign: 'center' },
  // Note
  noteCard: { backgroundColor: COLORS.light.bgSecondary, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg },
  noteText: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textMuted, textAlign: 'center', lineHeight: 20 },
  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: SPACING.xl },
  modalCard: { backgroundColor: COLORS.light.bgPrimary, borderRadius: BORDER_RADIUS.xl, padding: SPACING.xl },
  modalTitle: { fontSize: FONT_SIZES.default.h2, fontWeight: FONT_WEIGHTS.bold, color: COLORS.light.textPrimary, marginBottom: SPACING.lg },
  inputLabel: { fontSize: FONT_SIZES.default.bodySmall, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textSecondary, marginBottom: SPACING.xs, marginTop: SPACING.md },
  textInput: { backgroundColor: COLORS.light.bgSecondary, borderRadius: BORDER_RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: SPACING.md, fontSize: FONT_SIZES.default.body, color: COLORS.light.textPrimary },
  relGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  relChip: { backgroundColor: COLORS.light.bgSecondary, borderRadius: BORDER_RADIUS.md, paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md, borderWidth: 1, borderColor: 'transparent' },
  relChipActive: { borderColor: COLORS.light.accentPrimary, backgroundColor: COLORS.light.accentPrimary + '10' },
  relChipText: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary },
  relChipTextActive: { color: COLORS.light.accentPrimary, fontWeight: FONT_WEIGHTS.semibold },
  shareToggles: { marginTop: SPACING.sm },
  modalButtons: { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.xl },
  cancelButton: { flex: 1, paddingVertical: SPACING.md, alignItems: 'center', borderRadius: BORDER_RADIUS.md, borderWidth: 1, borderColor: COLORS.light.border },
  cancelText: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textSecondary },
  saveButton: { flex: 1, paddingVertical: SPACING.md, alignItems: 'center', borderRadius: BORDER_RADIUS.md, backgroundColor: COLORS.light.accentPrimary },
  saveText: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.semibold, color: '#FFFFFF' },
});
