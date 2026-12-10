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
import { useNotifications } from '../../src/hooks/useNotifications';

export default function NotificationSettingsScreen() {
  const { permissionGranted, requestPermission } = useNotifications();
  const [morningReminder, setMorningReminder] = useState(true);
  const [morningTime, setMorningTime] = useState('07:00');
  const [eveningReminder, setEveningReminder] = useState(true);
  const [eveningTime, setEveningTime] = useState('21:00');
  const [weeklyInsights, setWeeklyInsights] = useState(true);
  const [insightDay, setInsightDay] = useState('Sunday');
  const [dndEnabled, setDndEnabled] = useState(false);
  const [dndStart, setDndStart] = useState('22:00');
  const [dndEnd, setDndEnd] = useState('07:00');

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} accessibilityLabel="Go back">
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionHint}>
          We keep it gentle. No nagging, no guilt. Just the nudges you asked for.
        </Text>

        {/* Permission Status */}
        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>
                Notifications: {permissionGranted ? 'Enabled ✓' : 'Off'}
              </Text>
              {!permissionGranted && (
                <Text style={styles.settingHint}>
                  Enable to get gentle reminders for meds and routines.
                </Text>
              )}
            </View>
            {!permissionGranted && (
              <TouchableOpacity
                style={styles.enableButton}
                onPress={requestPermission}
                accessibilityLabel="Enable notifications"
              >
                <Text style={styles.enableButtonText}>Enable</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Routine Reminders */}
        <Text style={styles.sectionTitle}>Routine Reminders</Text>
        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Morning routine</Text>
              <Text style={styles.settingHint}>"{`Your morning is ready.`}"</Text>
            </View>
            <Switch
              value={morningReminder}
              onValueChange={setMorningReminder}
              trackColor={{ false: COLORS.light.border, true: COLORS.light.accentPrimary }}
              accessibilityLabel="Enable morning routine reminder"
            />
          </View>
          {morningReminder && (
            <Text style={styles.timeValue}>Daily at {morningTime}</Text>
          )}

          <View style={[styles.settingRow, styles.borderTop]}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Evening routine</Text>
              <Text style={styles.settingHint}>"{`Time to wind down.`}"</Text>
            </View>
            <Switch
              value={eveningReminder}
              onValueChange={setEveningReminder}
              trackColor={{ false: COLORS.light.border, true: COLORS.light.accentPrimary }}
              accessibilityLabel="Enable evening routine reminder"
            />
          </View>
          {eveningReminder && (
            <Text style={styles.timeValue}>Daily at {eveningTime}</Text>
          )}
        </View>

        {/* Weekly Insights */}
        <Text style={styles.sectionTitle}>Weekly Insights</Text>
        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Weekly patterns report</Text>
              <Text style={styles.settingHint}>"{`Your weekly patterns are ready.`}"</Text>
            </View>
            <Switch
              value={weeklyInsights}
              onValueChange={setWeeklyInsights}
              trackColor={{ false: COLORS.light.border, true: COLORS.light.accentPrimary }}
              accessibilityLabel="Enable weekly insight notifications"
            />
          </View>
          {weeklyInsights && (
            <Text style={styles.timeValue}>Every {insightDay} morning</Text>
          )}
        </View>

        {/* Do Not Disturb */}
        <Text style={styles.sectionTitle}>Do Not Disturb</Text>
        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Quiet hours</Text>
              <Text style={styles.settingHint}>Pause all non-alarm notifications</Text>
            </View>
            <Switch
              value={dndEnabled}
              onValueChange={setDndEnabled}
              trackColor={{ false: COLORS.light.border, true: COLORS.light.accentPrimary }}
              accessibilityLabel="Enable quiet hours"
            />
          </View>
          {dndEnabled && (
            <Text style={styles.timeValue}>{dndStart} — {dndEnd}</Text>
          )}
        </View>

        {/* Important note */}
        <View style={styles.noteCard}>
          <Text style={styles.noteTitle}>About medication reminders</Text>
          <Text style={styles.noteText}>
            Medication reminder settings are managed per medication in the Meds tab.
            Each medication can have its own reminder tier (gentle, normal, or urgent)
            and escalation rules.
          </Text>
        </View>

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
  sectionHint: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, marginBottom: SPACING.xl, lineHeight: 20 },
  sectionTitle: { fontSize: FONT_SIZES.default.bodySmall, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: SPACING.sm, marginTop: SPACING.lg },
  card: { backgroundColor: COLORS.light.cardBg, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: SPACING.xs },
  borderTop: { borderTopWidth: 1, borderTopColor: COLORS.light.border, marginTop: SPACING.md, paddingTop: SPACING.md },
  settingInfo: { flex: 1, marginRight: SPACING.md },
  settingLabel: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.medium, color: COLORS.light.textPrimary },
  settingHint: { fontSize: FONT_SIZES.default.caption, color: COLORS.light.textMuted, marginTop: 2, fontStyle: 'italic' },
  timeValue: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.accentPrimary, marginTop: SPACING.sm },
  noteCard: { backgroundColor: COLORS.light.bgSecondary, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, marginTop: SPACING.xl },
  noteTitle: { fontSize: FONT_SIZES.default.bodySmall, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textSecondary, marginBottom: SPACING.sm },
  noteText: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, lineHeight: 20 },
  enableButton: { backgroundColor: COLORS.light.accentPrimary, borderRadius: BORDER_RADIUS.md, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm },
  enableButtonText: { color: '#FFFFFF', fontSize: FONT_SIZES.default.bodySmall, fontWeight: FONT_WEIGHTS.semibold },
});
