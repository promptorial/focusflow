import { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TextInput,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';
import { MedicationProfile } from '../../types';
import { useMedicationStore } from '../../stores/useMedicationStore';

interface AddMedicationModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (profile: MedicationProfile, dosage: number, time: string, extraTimes?: string[]) => void;
  onAddCustom: (name: string, dosage: number, time: string) => void;
}

export default function AddMedicationModal({
  visible,
  onClose,
  onAdd,
  onAddCustom,
}: AddMedicationModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [step, setStep] = useState<'search' | 'dosage' | 'time' | 'custom'>('search');
  const [selectedProfile, setSelectedProfile] = useState<MedicationProfile | null>(null);
  const [selectedDosage, setSelectedDosage] = useState(0);
  const [scheduledTime, setScheduledTime] = useState('08:00');
  const [extraTimes, setExtraTimes] = useState<string[]>([]);
  const [customName, setCustomName] = useState('');
  const [customDosage, setCustomDosage] = useState('');

  const searchMedications = useMedicationStore((s) => s.searchMedications);
  const results = useMemo(() => searchMedications(searchQuery), [searchQuery, searchMedications]);

  const resetAndClose = () => {
    setSearchQuery('');
    setStep('search');
    setSelectedProfile(null);
    setSelectedDosage(0);
    setScheduledTime('08:00');
    setExtraTimes([]);
    setCustomName('');
    setCustomDosage('');
    onClose();
  };

  const isIR = selectedProfile?.releaseType === 'immediate';

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {step === 'search'
                ? 'Add Medication'
                : step === 'dosage'
                ? 'Select Dosage'
                : step === 'time'
                ? 'Set Schedule'
                : 'Custom Medication'}
            </Text>
            <TouchableOpacity onPress={resetAndClose}>
              <Text style={styles.modalClose}>{'✕'}</Text>
            </TouchableOpacity>
          </View>

          {step === 'search' && (
            <>
              <TextInput
                style={styles.searchInput}
                placeholder="Search by brand or generic name..."
                placeholderTextColor={COLORS.light.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus
                accessibilityLabel="Search medications"
              />
              <ScrollView style={styles.resultsList}>
                {results.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.medOption}
                    onPress={() => {
                      setSelectedProfile(item);
                      setStep('dosage');
                    }}
                  >
                    <Text style={styles.medOptionName}>{item.brandName}</Text>
                    <Text style={styles.medOptionGeneric}>{item.genericName}</Text>
                    {item.aliases && item.aliases.length > 0 && (
                      <Text style={styles.medOptionAliases}>
                        Also known as: {(item.aliases as string[]).join(', ')}
                      </Text>
                    )}
                    <Text style={styles.medOptionDuration}>
                      {item.durationMinutes
                        ? `${Math.round(item.durationMinutes / 60)}h duration`
                        : 'Steady-state (builds over days)'}
                    </Text>
                  </TouchableOpacity>
                ))}

                <TouchableOpacity
                  style={[styles.medOption, styles.customMedOption]}
                  onPress={() => setStep('custom')}
                >
                  <Text style={styles.customMedText}>+ Add custom medication</Text>
                  <Text style={styles.medOptionGeneric}>
                    For medications not listed above
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            </>
          )}

          {step === 'dosage' && selectedProfile && (
            <ScrollView>
              <Text style={styles.stepLabel}>
                {selectedProfile.brandName} — select your dosage
              </Text>
              {selectedProfile.dosages.map((dose) => (
                <TouchableOpacity
                  key={dose}
                  style={[
                    styles.dosageOption,
                    selectedDosage === dose && styles.dosageSelected,
                  ]}
                  onPress={() => {
                    setSelectedDosage(dose);
                    setStep('time');
                  }}
                >
                  <Text
                    style={[
                      styles.dosageText,
                      selectedDosage === dose && styles.dosageTextSelected,
                    ]}
                  >
                    {dose}mg
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          {step === 'time' && selectedProfile && (
            <ScrollView>
              <Text style={styles.stepLabel}>When do you take it?</Text>
              <View style={styles.timeRow}>
                <Text style={styles.timeLabel}>Dose 1:</Text>
                <TextInput
                  style={styles.timeInput}
                  value={scheduledTime}
                  onChangeText={setScheduledTime}
                  placeholder="08:00"
                  placeholderTextColor={COLORS.light.textMuted}
                  keyboardType="numbers-and-punctuation"
                />
              </View>

              {isIR && (
                <>
                  <Text style={styles.irNote}>
                    IR medications can be taken multiple times daily.
                  </Text>
                  {extraTimes.map((t, i) => (
                    <View key={i} style={styles.timeRow}>
                      <Text style={styles.timeLabel}>Dose {i + 2}:</Text>
                      <TextInput
                        style={styles.timeInput}
                        value={t}
                        onChangeText={(val) => {
                          const updated = [...extraTimes];
                          updated[i] = val;
                          setExtraTimes(updated);
                        }}
                        placeholder={`${12 + i * 4}:00`}
                        placeholderTextColor={COLORS.light.textMuted}
                        keyboardType="numbers-and-punctuation"
                      />
                      <TouchableOpacity
                        onPress={() => setExtraTimes(extraTimes.filter((_, j) => j !== i))}
                      >
                        <Text style={styles.removeTimeText}>{'✕'}</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                  {extraTimes.length < 3 && (
                    <TouchableOpacity
                      onPress={() =>
                        setExtraTimes([
                          ...extraTimes,
                          `${12 + extraTimes.length * 4}:00`,
                        ])
                      }
                      style={styles.addTimeButton}
                    >
                      <Text style={styles.addTimeText}>+ Add another dose time</Text>
                    </TouchableOpacity>
                  )}
                </>
              )}

              <TouchableOpacity
                style={styles.confirmButton}
                onPress={() => {
                  onAdd(
                    selectedProfile,
                    selectedDosage,
                    scheduledTime,
                    extraTimes.length > 0 ? extraTimes : undefined
                  );
                  resetAndClose();
                }}
              >
                <Text style={styles.confirmButtonText}>Add Medication</Text>
              </TouchableOpacity>
            </ScrollView>
          )}

          {step === 'custom' && (
            <ScrollView>
              <Text style={styles.stepLabel}>Add a custom medication</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Medication name"
                placeholderTextColor={COLORS.light.textMuted}
                value={customName}
                onChangeText={setCustomName}
                autoFocus
              />
              <TextInput
                style={[styles.searchInput, { marginTop: SPACING.sm }]}
                placeholder="Dosage (mg)"
                placeholderTextColor={COLORS.light.textMuted}
                value={customDosage}
                onChangeText={setCustomDosage}
                keyboardType="numeric"
              />
              <TextInput
                style={[styles.searchInput, { marginTop: SPACING.sm }]}
                placeholder="Time (e.g. 08:00)"
                placeholderTextColor={COLORS.light.textMuted}
                value={scheduledTime}
                onChangeText={setScheduledTime}
                keyboardType="numbers-and-punctuation"
              />
              <TouchableOpacity
                style={[
                  styles.confirmButton,
                  (!customName || !customDosage) && styles.confirmDisabled,
                ]}
                disabled={!customName || !customDosage}
                onPress={() => {
                  onAddCustom(
                    customName,
                    parseInt(customDosage, 10) || 0,
                    scheduledTime
                  );
                  resetAndClose();
                }}
              >
                <Text style={styles.confirmButtonText}>Add Custom Medication</Text>
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: COLORS.light.bgPrimary, borderTopLeftRadius: BORDER_RADIUS.xl, borderTopRightRadius: BORDER_RADIUS.xl, padding: SPACING.lg, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.lg },
  modalTitle: { fontSize: FONT_SIZES.default.h2, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary },
  modalClose: { fontSize: 24, color: COLORS.light.textMuted, padding: SPACING.sm },
  searchInput: { backgroundColor: COLORS.light.bgSecondary, borderRadius: BORDER_RADIUS.md, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, fontSize: FONT_SIZES.default.body, color: COLORS.light.textPrimary, minHeight: 44 },
  resultsList: { marginTop: SPACING.md, maxHeight: 400 },
  medOption: { backgroundColor: COLORS.light.cardBg, borderRadius: BORDER_RADIUS.md, padding: SPACING.lg, marginBottom: SPACING.sm },
  medOptionName: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary },
  medOptionGeneric: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, marginTop: 2 },
  medOptionAliases: { fontSize: FONT_SIZES.default.caption, color: COLORS.light.accentPrimary, marginTop: 2, fontStyle: 'italic' },
  medOptionDuration: { fontSize: FONT_SIZES.default.caption, color: COLORS.light.textMuted, marginTop: 4 },
  customMedOption: { borderWidth: 1, borderColor: COLORS.light.accentPrimary + '40', borderStyle: 'dashed' },
  customMedText: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.accentPrimary },
  stepLabel: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textSecondary, marginBottom: SPACING.lg },
  dosageOption: { backgroundColor: COLORS.light.cardBg, borderRadius: BORDER_RADIUS.md, padding: SPACING.lg, marginBottom: SPACING.sm, alignItems: 'center', minHeight: 48, justifyContent: 'center' },
  dosageSelected: { backgroundColor: COLORS.light.accentPrimary + '20', borderWidth: 2, borderColor: COLORS.light.accentPrimary },
  dosageText: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary },
  dosageTextSelected: { color: COLORS.light.accentPrimary },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginBottom: SPACING.md },
  timeLabel: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textSecondary, width: 60 },
  timeInput: { flex: 1, backgroundColor: COLORS.light.bgSecondary, borderRadius: BORDER_RADIUS.md, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, fontSize: FONT_SIZES.default.body, color: COLORS.light.textPrimary, minHeight: 44 },
  removeTimeText: { fontSize: 18, color: COLORS.light.textMuted, padding: SPACING.sm },
  irNote: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.accentWarm, marginBottom: SPACING.md, fontStyle: 'italic' },
  addTimeButton: { paddingVertical: SPACING.sm, marginBottom: SPACING.lg },
  addTimeText: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.accentPrimary, fontWeight: FONT_WEIGHTS.medium },
  confirmButton: { backgroundColor: COLORS.light.accentPrimary, borderRadius: BORDER_RADIUS.lg, paddingVertical: SPACING.lg, alignItems: 'center', marginTop: SPACING.lg, minHeight: 56, justifyContent: 'center' },
  confirmDisabled: { opacity: 0.5 },
  confirmButtonText: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: '#FFFFFF' },
});
