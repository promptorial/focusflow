import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Share,
} from 'react-native';
import { router } from 'expo-router';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../src/constants/theme';

export default function DoctorReportScreen() {
  const [dateRange, setDateRange] = useState<'7' | '14' | '30'>('30');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    // In production, this calls pdfReport.generateDoctorReport()
    setTimeout(() => setIsGenerating(false), 1500);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        title: 'ADHD Tracker — Patient Report',
        message: 'Your ADHD Tracker report is ready. In a future version, this will be a formatted PDF.',
      });
    } catch (error) {
      // User cancelled share
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} accessibilityLabel="Go back">
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Doctor Report</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.subtitle}>
          Generate a report you can share with your doctor, therapist, or psychiatrist.
        </Text>

        {/* Date range selector */}
        <Text style={styles.label}>Time period</Text>
        <View style={styles.rangeRow}>
          {(['7', '14', '30'] as const).map((range) => (
            <TouchableOpacity
              key={range}
              style={[styles.rangeButton, dateRange === range && styles.rangeActive]}
              onPress={() => setDateRange(range)}
              accessibilityLabel={`Last ${range} days`}
              accessibilityState={{ selected: dateRange === range }}
            >
              <Text style={[styles.rangeText, dateRange === range && styles.rangeTextActive]}>
                {range} days
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Report preview */}
        <View style={styles.previewCard}>
          <Text style={styles.previewTitle}>Report will include:</Text>
          <View style={styles.previewList}>
            <Text style={styles.previewItem}>✓ Medication adherence rate and timing</Text>
            <Text style={styles.previewItem}>✓ Effectiveness ratings over time</Text>
            <Text style={styles.previewItem}>✓ Side effects reported</Text>
            <Text style={styles.previewItem}>✓ Mood and emotion patterns</Text>
            <Text style={styles.previewItem}>✓ Routine completion rates</Text>
            <Text style={styles.previewItem}>✓ Focus and energy trends</Text>
            <Text style={styles.previewItem}>✓ Your notes and observations</Text>
          </View>
        </View>

        {/* Generate button */}
        <TouchableOpacity
          style={styles.generateButton}
          onPress={handleGenerate}
          disabled={isGenerating}
          accessibilityLabel="Generate report"
        >
          <Text style={styles.generateText}>
            {isGenerating ? 'Generating...' : 'Generate Report'}
          </Text>
        </TouchableOpacity>

        {/* Share button */}
        <TouchableOpacity
          style={styles.shareButton}
          onPress={handleShare}
          accessibilityLabel="Share report"
        >
          <Text style={styles.shareText}>Share Report</Text>
        </TouchableOpacity>

        {/* Disclaimer */}
        <Text style={styles.disclaimer}>
          This report is generated from your self-reported data. It is not a medical document
          and should not be used as a substitute for professional medical advice.
        </Text>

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
  subtitle: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textSecondary, marginBottom: SPACING.xl, lineHeight: 22 },
  label: { fontSize: FONT_SIZES.default.bodySmall, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: SPACING.sm },
  rangeRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.xl },
  rangeButton: { flex: 1, paddingVertical: SPACING.md, borderRadius: BORDER_RADIUS.md, backgroundColor: COLORS.light.bgSecondary, alignItems: 'center', minHeight: 44 },
  rangeActive: { backgroundColor: COLORS.light.accentPrimary + '20', borderWidth: 1, borderColor: COLORS.light.accentPrimary },
  rangeText: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textSecondary },
  rangeTextActive: { color: COLORS.light.accentPrimary, fontWeight: FONT_WEIGHTS.semibold },
  previewCard: { backgroundColor: COLORS.light.cardBg, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, marginBottom: SPACING.xl },
  previewTitle: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary, marginBottom: SPACING.md },
  previewList: { gap: SPACING.sm },
  previewItem: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, lineHeight: 20 },
  generateButton: { backgroundColor: COLORS.light.accentPrimary, borderRadius: BORDER_RADIUS.lg, paddingVertical: SPACING.lg, alignItems: 'center', marginBottom: SPACING.md, minHeight: 56, justifyContent: 'center' },
  generateText: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: '#FFFFFF' },
  shareButton: { borderWidth: 1, borderColor: COLORS.light.accentPrimary, borderRadius: BORDER_RADIUS.lg, paddingVertical: SPACING.lg, alignItems: 'center', marginBottom: SPACING.xl, minHeight: 56, justifyContent: 'center' },
  shareText: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.accentPrimary },
  disclaimer: { fontSize: FONT_SIZES.default.caption, color: COLORS.light.textMuted, textAlign: 'center', lineHeight: 18 },
});
