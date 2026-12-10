import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../src/constants/theme';
import { useResponsive } from '../../src/hooks/useResponsive';
import { CurveShape, MedicationProfile, DoseStatus } from '../../src/types';
import { useMedicationStore } from '../../src/stores/useMedicationStore';
import MedicationCurveInline from '../../src/components/medication/MedicationCurveInline';
import DoseSlot from '../../src/components/medication/DoseSlot';
import AddMedicationModal from '../../src/components/medication/AddMedicationModal';

export default function MedsScreen() {
  const { isTablet, contentWidth, chartWidth } = useResponsive();
  const [showAddModal, setShowAddModal] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  const storeMeds = useMedicationStore((s) => s.medications);
  const todayLogs = useMedicationStore((s) => s.todayLogs);
  const loadMedications = useMedicationStore((s) => s.loadMedications);
  const addMedicationToStore = useMedicationStore((s) => s.addMedication);
  const addCustomMedication = useMedicationStore((s) => s.addCustomMedication);
  const logDoseToStore = useMedicationStore((s) => s.logDose);
  const resetDoseStatus = useMedicationStore((s) => s.resetDoseStatus);

  useEffect(() => {
    loadMedications();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  // Build dose slots: one per scheduled time per medication
  const doseSlots = useMemo(() => {
    const slots: Array<{
      medId: string;
      brandName: string;
      genericName: string;
      dosageMg: number;
      scheduledTime: string;
      onsetMinutes: number;
      peakMinutes: number;
      peakTwoMinutes?: number;
      durationMinutes: number;
      curveShape: CurveShape;
      isPRN?: boolean;
      isMultiDose: boolean;
      status: DoseStatus | null;
      takenAt: string | null;
    }> = [];

    for (const med of storeMeds) {
      const times = med.scheduledTimes || [med.scheduledTime];
      const isMultiDose = times.length > 1;

      for (const time of times) {
        const log = todayLogs.find(
          (l) => l.medicationId === med.id && l.scheduledTime === time
        );
        slots.push({
          medId: med.id,
          brandName: med.name.split(' ')[0] || med.name,
          genericName: med.genericName,
          dosageMg: med.dosageMg,
          scheduledTime: time,
          onsetMinutes: med.onsetMinutes,
          peakMinutes: med.peakMinutes,
          peakTwoMinutes: med.peakTwoMinutes,
          durationMinutes: med.durationMinutes,
          curveShape: med.curveShape,
          isPRN: med.isPRN,
          isMultiDose,
          status: log?.status ?? null,
          takenAt: log?.takenAt ?? null,
        });
      }
    }

    return slots;
  }, [storeMeds, todayLogs]);

  const handleAddMedication = (
    profile: MedicationProfile,
    dosage: number,
    time: string,
    extraTimes?: string[]
  ) => {
    addMedicationToStore(profile.id, dosage, time, extraTimes);
    setShowAddModal(false);
  };

  const handleAddCustom = (name: string, dosage: number, time: string) => {
    addCustomMedication(name, dosage, time);
    setShowAddModal(false);
  };

  const timeString = currentTime.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  // Build a MedicationProfile for the curve from stored data
  const buildProfileForCurve = useCallback(
    (slot: (typeof doseSlots)[0]): MedicationProfile => ({
      id: slot.medId,
      brandName: slot.brandName,
      genericName: slot.genericName,
      class: 'amphetamine' as const,
      releaseType: 'immediate' as const,
      onsetMinutes: slot.onsetMinutes,
      peakMinutes: slot.peakMinutes,
      peakTwoMinutes: slot.peakTwoMinutes,
      durationMinutes: slot.durationMinutes,
      curveShape: slot.curveShape,
      dosages: [slot.dosageMg],
    }),
    []
  );

  return (
    <SafeAreaView style={[styles.container, isTablet && { alignItems: 'center' as const }]}>
      <View style={[styles.clockBar, isTablet && { width: contentWidth, maxWidth: 600 }]}>
        <Text style={styles.clockText}>{timeString}</Text>
      </View>

      <ScrollView
        style={[styles.scrollView, isTablet && { width: contentWidth, maxWidth: 600 }]}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Medications</Text>

        {doseSlots.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>{'💊'}</Text>
            <Text style={styles.emptyTitle}>No medications yet</Text>
            <Text style={styles.emptyText}>
              Add your medication to start tracking. No pressure.
            </Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowAddModal(true)}
              accessibilityLabel="Add a medication"
            >
              <Text style={styles.addButtonText}>Add Medication</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {doseSlots.map((slot) => (
              <View key={`${slot.medId}-${slot.scheduledTime}`} style={styles.medCard}>
                <View style={styles.medHeader}>
                  <View>
                    <Text style={styles.medName}>
                      {slot.brandName} {slot.dosageMg}mg
                    </Text>
                    <Text style={styles.medGeneric}>{slot.genericName}</Text>
                  </View>
                  <Text style={styles.medSchedule}>
                    {slot.isMultiDose ? `Dose @ ${slot.scheduledTime}` : `Scheduled: ${slot.scheduledTime}`}
                  </Text>
                </View>

                <DoseSlot
                  medId={slot.medId}
                  brandName={slot.brandName}
                  scheduledTime={slot.scheduledTime}
                  status={slot.status}
                  isPRN={slot.isPRN}
                  onLog={(status) =>
                    logDoseToStore(slot.medId, status, slot.scheduledTime)
                  }
                  onReset={() => resetDoseStatus(slot.medId, slot.scheduledTime)}
                />

                {/* Medication curve using REAL pharmacokinetics service */}
                {slot.status === 'taken' && slot.takenAt && slot.onsetMinutes > 0 && (
                  <MedicationCurve
                    profile={buildProfileForCurve(slot)}
                    takenAt={slot.takenAt}
                  />
                )}
              </View>
            ))}

            <TouchableOpacity
              style={styles.addAnotherButton}
              onPress={() => setShowAddModal(true)}
              accessibilityLabel="Add another medication"
            >
              <Text style={styles.addAnotherText}>+ Add Medication</Text>
            </TouchableOpacity>
          </>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      <AddMedicationModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAddMedication}
        onAddCustom={handleAddCustom}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.light.bgPrimary },
  clockBar: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.sm, paddingBottom: SPACING.xs, alignItems: 'flex-end' },
  clockText: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, fontWeight: FONT_WEIGHTS.medium, fontVariant: ['tabular-nums'] },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: SPACING.lg },
  title: { fontSize: FONT_SIZES.default.h1, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary, marginBottom: SPACING.lg, marginTop: SPACING.sm },
  emptyState: { alignItems: 'center', paddingVertical: SPACING.xxl * 2 },
  emptyEmoji: { fontSize: 48, marginBottom: SPACING.lg },
  emptyTitle: { fontSize: FONT_SIZES.default.h2, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary, marginBottom: SPACING.sm },
  emptyText: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textSecondary, textAlign: 'center', marginBottom: SPACING.xl },
  addButton: { backgroundColor: COLORS.light.accentPrimary, borderRadius: BORDER_RADIUS.lg, paddingVertical: SPACING.lg, paddingHorizontal: SPACING.xxl, minHeight: 56, justifyContent: 'center' },
  addButtonText: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: '#FFFFFF' },
  medCard: { backgroundColor: COLORS.light.cardBg, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, marginBottom: SPACING.md, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  medHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: SPACING.md },
  medName: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary },
  medGeneric: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, marginTop: 2 },
  medSchedule: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textMuted },
  addAnotherButton: { paddingVertical: SPACING.lg, alignItems: 'center' },
  addAnotherText: { fontSize: FONT_SIZES.default.body, color: COLORS.light.accentPrimary, fontWeight: FONT_WEIGHTS.medium },
});
