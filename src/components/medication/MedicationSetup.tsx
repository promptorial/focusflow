import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  FlatList,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';
import { MedicationProfile } from '../../types';
import medicationsData from '../../data/medications.json';

interface MedicationSetupProps {
  visible: boolean;
  onAdd: (profile: MedicationProfile, dosage: number, scheduledTime: string) => void;
  onCancel: () => void;
}

type SetupStep = 'select' | 'dosage' | 'time';

export default function MedicationSetup({ visible, onAdd, onCancel }: MedicationSetupProps) {
  const [step, setStep] = useState<SetupStep>('select');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProfile, setSelectedProfile] = useState<MedicationProfile | null>(null);
  const [selectedDosage, setSelectedDosage] = useState<number | null>(null);
  const [scheduledHour, setScheduledHour] = useState(8);
  const [scheduledMinute, setScheduledMinute] = useState(0);

  const profiles = medicationsData.medications as MedicationProfile[];
  const filteredProfiles = searchQuery.trim()
    ? profiles.filter(
        (p) =>
          p.brandName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.genericName.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : profiles;

  const handleSelectProfile = (profile: MedicationProfile) => {
    setSelectedProfile(profile);
    setSelectedDosage(profile.dosages[Math.floor(profile.dosages.length / 2)]);
    setStep('dosage');
  };

  const handleConfirmDosage = () => {
    setStep('time');
  };

  const handleConfirmTime = () => {
    if (!selectedProfile || !selectedDosage) return;
    const time = `${scheduledHour.toString().padStart(2, '0')}:${scheduledMinute.toString().padStart(2, '0')}`;
    onAdd(selectedProfile, selectedDosage, time);
    // Reset
    setStep('select');
    setSearchQuery('');
    setSelectedProfile(null);
    setSelectedDosage(null);
    setScheduledHour(8);
    setScheduledMinute(0);
  };

  const handleBack = () => {
    if (step === 'time') setStep('dosage');
    else if (step === 'dosage') setStep('select');
    else onCancel();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton} accessibilityLabel="Go back">
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {step === 'select' ? 'Add Medication' : step === 'dosage' ? 'Select Dosage' : 'Set Time'}
          </Text>
          <TouchableOpacity onPress={onCancel} style={styles.closeButton} accessibilityLabel="Cancel">
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        </View>

        {step === 'select' && (
          <View style={styles.content}>
            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search medications..."
              placeholderTextColor={COLORS.light.textMuted}
              autoFocus
              accessibilityLabel="Search medications"
            />
            <FlatList
              data={filteredProfiles}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.medOption}
                  onPress={() => handleSelectProfile(item)}
                  accessibilityLabel={`${item.brandName}, ${item.genericName}`}
                >
                  <Text style={styles.medName}>{item.brandName}</Text>
                  <Text style={styles.medGeneric}>{item.genericName}</Text>
                  <Text style={styles.medInfo}>
                    {item.durationMinutes
                      ? `${item.class === 'methylphenidate' ? 'Methylphenidate' : 'Amphetamine'} · ${Math.round(item.durationMinutes / 60)}h duration`
                      : `Non-stimulant · builds over ${item.steadyStateDays} days`}
                  </Text>
                </TouchableOpacity>
              )}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContent}
            />
            <Text style={styles.disclaimer}>
              Don't see your medication? More will be added. For now, pick the closest match.
            </Text>
          </View>
        )}

        {step === 'dosage' && selectedProfile && (
          <View style={styles.content}>
            <Text style={styles.selectedMedName}>{selectedProfile.brandName}</Text>
            <Text style={styles.sectionLabel}>What's your dosage?</Text>
            <View style={styles.dosageGrid}>
              {selectedProfile.dosages.map((dose) => (
                <TouchableOpacity
                  key={dose}
                  style={[
                    styles.dosageButton,
                    selectedDosage === dose && styles.dosageButtonActive,
                  ]}
                  onPress={() => setSelectedDosage(dose)}
                  accessibilityLabel={`${dose} milligrams`}
                  accessibilityState={{ selected: selectedDosage === dose }}
                >
                  <Text
                    style={[
                      styles.dosageText,
                      selectedDosage === dose && styles.dosageTextActive,
                    ]}
                  >
                    {dose}mg
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={styles.continueButton}
              onPress={handleConfirmDosage}
              accessibilityLabel="Continue to set time"
            >
              <Text style={styles.continueText}>Continue</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 'time' && (
          <View style={styles.content}>
            <Text style={styles.sectionLabel}>When do you usually take it?</Text>
            <View style={styles.timePickerContainer}>
              <View style={styles.timeColumn}>
                <TouchableOpacity
                  onPress={() => setScheduledHour((h) => (h + 1) % 24)}
                  style={styles.timeArrow}
                  accessibilityLabel="Increase hour"
                >
                  <Text style={styles.arrowText}>▲</Text>
                </TouchableOpacity>
                <Text style={styles.timeDigit}>
                  {scheduledHour.toString().padStart(2, '0')}
                </Text>
                <TouchableOpacity
                  onPress={() => setScheduledHour((h) => (h - 1 + 24) % 24)}
                  style={styles.timeArrow}
                  accessibilityLabel="Decrease hour"
                >
                  <Text style={styles.arrowText}>▼</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.timeSeparator}>:</Text>
              <View style={styles.timeColumn}>
                <TouchableOpacity
                  onPress={() => setScheduledMinute((m) => (m + 15) % 60)}
                  style={styles.timeArrow}
                  accessibilityLabel="Increase minutes"
                >
                  <Text style={styles.arrowText}>▲</Text>
                </TouchableOpacity>
                <Text style={styles.timeDigit}>
                  {scheduledMinute.toString().padStart(2, '0')}
                </Text>
                <TouchableOpacity
                  onPress={() => setScheduledMinute((m) => (m - 15 + 60) % 60)}
                  style={styles.timeArrow}
                  accessibilityLabel="Decrease minutes"
                >
                  <Text style={styles.arrowText}>▼</Text>
                </TouchableOpacity>
              </View>
            </View>
            <Text style={styles.timeHint}>
              You can always change this later in settings.
            </Text>
            <TouchableOpacity
              style={styles.continueButton}
              onPress={handleConfirmTime}
              accessibilityLabel="Add medication"
            >
              <Text style={styles.continueText}>Add Medication</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.light.bgPrimary },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.light.border, paddingTop: 60 },
  backButton: { padding: SPACING.sm, minWidth: 60 },
  backText: { fontSize: FONT_SIZES.default.body, color: COLORS.light.accentPrimary },
  headerTitle: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary },
  closeButton: { padding: SPACING.sm },
  closeText: { fontSize: 20, color: COLORS.light.textMuted },
  content: { flex: 1, paddingHorizontal: SPACING.lg, paddingTop: SPACING.lg },
  searchInput: { backgroundColor: COLORS.light.cardBg, borderRadius: BORDER_RADIUS.md, padding: SPACING.lg, fontSize: FONT_SIZES.default.body, color: COLORS.light.textPrimary, borderWidth: 1, borderColor: COLORS.light.border, marginBottom: SPACING.lg },
  listContent: { paddingBottom: SPACING.xl },
  medOption: { backgroundColor: COLORS.light.cardBg, borderRadius: BORDER_RADIUS.md, padding: SPACING.lg, marginBottom: SPACING.sm },
  medName: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary },
  medGeneric: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, marginTop: 2 },
  medInfo: { fontSize: FONT_SIZES.default.caption, color: COLORS.light.textMuted, marginTop: 4 },
  disclaimer: { fontSize: FONT_SIZES.default.caption, color: COLORS.light.textMuted, textAlign: 'center', paddingVertical: SPACING.md },
  selectedMedName: { fontSize: FONT_SIZES.default.h2, fontWeight: FONT_WEIGHTS.bold, color: COLORS.light.textPrimary, marginBottom: SPACING.xl },
  sectionLabel: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.medium, color: COLORS.light.textPrimary, marginBottom: SPACING.lg },
  dosageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md, marginBottom: SPACING.xxl },
  dosageButton: { paddingVertical: SPACING.lg, paddingHorizontal: SPACING.xl, borderRadius: BORDER_RADIUS.md, backgroundColor: COLORS.light.bgSecondary, minWidth: 80, alignItems: 'center', minHeight: 48 },
  dosageButtonActive: { backgroundColor: COLORS.light.accentPrimary + '20', borderWidth: 2, borderColor: COLORS.light.accentPrimary },
  dosageText: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.medium, color: COLORS.light.textSecondary },
  dosageTextActive: { color: COLORS.light.accentPrimary, fontWeight: FONT_WEIGHTS.semibold },
  timePickerContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.xxl },
  timeColumn: { alignItems: 'center' },
  timeArrow: { padding: SPACING.md, minHeight: 44, justifyContent: 'center' },
  arrowText: { fontSize: 18, color: COLORS.light.accentPrimary },
  timeDigit: { fontSize: 48, fontWeight: FONT_WEIGHTS.bold, color: COLORS.light.textPrimary, fontVariant: ['tabular-nums'], minWidth: 70, textAlign: 'center' },
  timeSeparator: { fontSize: 48, fontWeight: FONT_WEIGHTS.bold, color: COLORS.light.textPrimary, marginHorizontal: SPACING.sm },
  timeHint: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textMuted, textAlign: 'center', marginBottom: SPACING.xl },
  continueButton: { backgroundColor: COLORS.light.accentPrimary, borderRadius: BORDER_RADIUS.lg, paddingVertical: SPACING.lg, alignItems: 'center', minHeight: 56, justifyContent: 'center' },
  continueText: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: '#FFFFFF' },
});
