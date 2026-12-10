import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Switch,
  TextInput,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../src/constants/theme';
import { exportData, shareExport, ExportOptions } from '../../src/services/dataExport';

function getDefaultDateFrom(): string {
  const d = new Date();
  d.setDate(d.getDate() - 30);
  return d.toISOString().split('T')[0];
}

function getDefaultDateTo(): string {
  return new Date().toISOString().split('T')[0];
}

export default function ExportScreen() {
  const [includeRoutines, setIncludeRoutines] = useState(true);
  const [includeMedications, setIncludeMedications] = useState(true);
  const [includeEmotions, setIncludeEmotions] = useState(true);
  const [includeTasks, setIncludeTasks] = useState(true);
  const [format, setFormat] = useState<'csv' | 'json'>('csv');
  const [dateFrom, setDateFrom] = useState(getDefaultDateFrom());
  const [dateTo, setDateTo] = useState(getDefaultDateTo());
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      const options: ExportOptions = {
        includeRoutines,
        includeMedications,
        includeEmotions,
        includeTasks,
        includeTimerSessions: false,
        dateFrom,
        dateTo,
        format,
      };
      const path = await exportData(options);
      await shareExport(path);
    } catch (e: any) {
      Alert.alert('Export error', e.message || 'Something went wrong.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} accessibilityLabel="Go back">
          <Text style={styles.backText}>{'←'} Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Export Data</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Data types */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What to export</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>{'☀️'} Routines</Text>
              <Switch value={includeRoutines} onValueChange={setIncludeRoutines} trackColor={{ false: COLORS.light.border, true: COLORS.light.accentPrimary }} />
            </View>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>{'💊'} Medications</Text>
              <Switch value={includeMedications} onValueChange={setIncludeMedications} trackColor={{ false: COLORS.light.border, true: COLORS.light.accentPrimary }} />
            </View>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>{'💜'} Emotions</Text>
              <Switch value={includeEmotions} onValueChange={setIncludeEmotions} trackColor={{ false: COLORS.light.border, true: COLORS.light.accentPrimary }} />
            </View>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>{'✨'} Tasks & Brain Dump</Text>
              <Switch value={includeTasks} onValueChange={setIncludeTasks} trackColor={{ false: COLORS.light.border, true: COLORS.light.accentPrimary }} />
            </View>
          </View>
        </View>

        {/* Date range */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Date range</Text>
          <View style={styles.card}>
            <View style={styles.dateRow}>
              <Text style={styles.dateLabel}>From</Text>
              <TextInput
                style={styles.dateInput}
                value={dateFrom}
                onChangeText={setDateFrom}
                placeholder="YYYY-MM-DD"
                accessibilityLabel="Start date"
              />
            </View>
            <View style={styles.dateRow}>
              <Text style={styles.dateLabel}>To</Text>
              <TextInput
                style={styles.dateInput}
                value={dateTo}
                onChangeText={setDateTo}
                placeholder="YYYY-MM-DD"
                accessibilityLabel="End date"
              />
            </View>
          </View>
        </View>

        {/* Format */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Format</Text>
          <View style={styles.formatRow}>
            <TouchableOpacity
              style={[styles.formatButton, format === 'csv' && styles.formatActive]}
              onPress={() => setFormat('csv')}
              accessibilityLabel="CSV format"
              accessibilityState={{ selected: format === 'csv' }}
            >
              <Text style={[styles.formatText, format === 'csv' && styles.formatTextActive]}>CSV</Text>
              <Text style={styles.formatDesc}>Spreadsheets</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.formatButton, format === 'json' && styles.formatActive]}
              onPress={() => setFormat('json')}
              accessibilityLabel="JSON format"
              accessibilityState={{ selected: format === 'json' }}
            >
              <Text style={[styles.formatText, format === 'json' && styles.formatTextActive]}>JSON</Text>
              <Text style={styles.formatDesc}>Developers</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Export button */}
        <TouchableOpacity
          style={styles.exportButton}
          onPress={handleExport}
          disabled={exporting}
          accessibilityLabel="Export and share data"
        >
          <Text style={styles.exportText}>
            {exporting ? 'Exporting...' : 'Export & Share'}
          </Text>
        </TouchableOpacity>

        {/* Doctor report link */}
        <TouchableOpacity
          style={styles.doctorButton}
          onPress={() => router.push('/reports/doctor-report')}
          accessibilityLabel="Generate doctor report"
        >
          <Text style={styles.doctorText}>{'📋'} Generate Doctor Report (PDF)</Text>
        </TouchableOpacity>

        {/* Privacy note */}
        <View style={styles.privacyNote}>
          <Text style={styles.privacyIcon}>{'🔒'}</Text>
          <Text style={styles.privacyText}>
            Your data is exported to a file on your device. It is not sent to any server.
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
  section: { marginBottom: SPACING.xl },
  sectionTitle: { fontSize: FONT_SIZES.default.bodySmall, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: SPACING.sm },
  card: { backgroundColor: COLORS.light.cardBg, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.light.border },
  rowLabel: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textPrimary },
  dateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: SPACING.sm },
  dateLabel: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textSecondary, width: 50 },
  dateInput: { flex: 1, fontSize: FONT_SIZES.default.body, color: COLORS.light.textPrimary, backgroundColor: COLORS.light.bgSecondary, borderRadius: BORDER_RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, marginLeft: SPACING.md },
  formatRow: { flexDirection: 'row', gap: SPACING.md },
  formatButton: { flex: 1, backgroundColor: COLORS.light.cardBg, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, alignItems: 'center', borderWidth: 2, borderColor: 'transparent' },
  formatActive: { borderColor: COLORS.light.accentPrimary, backgroundColor: COLORS.light.accentPrimary + '08' },
  formatText: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.bold, color: COLORS.light.textPrimary },
  formatTextActive: { color: COLORS.light.accentPrimary },
  formatDesc: { fontSize: FONT_SIZES.default.caption, color: COLORS.light.textMuted, marginTop: 2 },
  exportButton: { backgroundColor: COLORS.light.accentPrimary, borderRadius: BORDER_RADIUS.lg, paddingVertical: SPACING.lg, alignItems: 'center', marginBottom: SPACING.md, minHeight: 56, justifyContent: 'center' },
  exportText: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: '#FFFFFF' },
  doctorButton: { backgroundColor: COLORS.light.cardBg, borderRadius: BORDER_RADIUS.lg, paddingVertical: SPACING.lg, alignItems: 'center', marginBottom: SPACING.xl, borderWidth: 1, borderColor: COLORS.light.border },
  doctorText: { fontSize: FONT_SIZES.default.body, color: COLORS.light.accentPrimary, fontWeight: FONT_WEIGHTS.medium },
  privacyNote: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.sm, backgroundColor: COLORS.light.bgSecondary, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg },
  privacyIcon: { fontSize: 20 },
  privacyText: { flex: 1, fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, lineHeight: 20 },
});
