import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Switch,
} from 'react-native';
import { router } from 'expo-router';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../src/constants/theme';

interface MedicationSetting {
  id: string;
  name: string;
  dosage: string;
  scheduledTime: string;
  reminderTier: 'gentle' | 'timeSensitive' | 'alarm';
  escalationEnabled: boolean;
}

export default function MedicationSettingsScreen() {
  const [medications, setMedications] = useState<MedicationSetting[]>([]);

  const tierLabels = {
    gentle: 'Gentle (silent badge)',
    timeSensitive: 'Normal (sound + vibration)',
    alarm: 'Urgent (persistent until dismissed)',
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} accessibilityLabel="Go back">
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Medication Settings</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {medications.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              No medications configured yet. Add one from the Meds tab.
            </Text>
          </View>
        ) : (
          medications.map((med) => (
            <View key={med.id} style={styles.medCard}>
              <Text style={styles.medName}>{med.name}</Text>
              <Text style={styles.medDosage}>{med.dosage}</Text>

              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Scheduled Time</Text>
                <Text style={styles.settingValue}>{med.scheduledTime}</Text>
              </View>

              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Reminder Type</Text>
                <Text style={styles.settingValue}>{tierLabels[med.reminderTier]}</Text>
              </View>

              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Auto-escalate if no response</Text>
                <Switch
                  value={med.escalationEnabled}
                  trackColor={{ false: COLORS.light.border, true: COLORS.light.accentPrimary }}
                  onValueChange={(value) =>
                    setMedications((prev) =>
                      prev.map((m) =>
                        m.id === med.id ? { ...m, escalationEnabled: value } : m
                      )
                    )
                  }
                  accessibilityLabel="Enable escalating reminders"
                />
              </View>

              <Text style={styles.escalationHint}>
                Gentle at scheduled time → Sound after 15 min → Persistent after 30 min
              </Text>
            </View>
          ))
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.light.bgPrimary },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md },
  backText: { fontSize: FONT_SIZES.default.body, color: COLORS.light.accentPrimary },
  headerTitle: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary },
  scrollContent: { paddingHorizontal: SPACING.lg },
  emptyState: { paddingVertical: SPACING.xxl * 2, alignItems: 'center' },
  emptyText: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textSecondary, textAlign: 'center' },
  medCard: { backgroundColor: COLORS.light.cardBg, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, marginBottom: SPACING.md },
  medName: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary },
  medDosage: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, marginBottom: SPACING.lg },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: SPACING.md, borderTopWidth: 1, borderTopColor: COLORS.light.border },
  settingLabel: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textPrimary, flex: 1 },
  settingValue: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary },
  escalationHint: { fontSize: FONT_SIZES.default.caption, color: COLORS.light.textMuted, marginTop: SPACING.sm, lineHeight: 18 },
});
