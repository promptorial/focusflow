import { ScrollView, Text, StyleSheet, SafeAreaView, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, BORDER_RADIUS } from '../../src/constants/theme';

export default function PrivacyPolicyScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} accessibilityLabel="Go back">
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Privacy Policy</Text>
        <View style={{ width: 60 }} />
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.updated}>Last updated: December 2026</Text>

        <Text style={styles.heading}>Your Data Stays on Your Device</Text>
        <Text style={styles.body}>
          FocusFlow is built local-first. Your routines, medication logs, emotion check-ins, and all personal data are stored on your device using SQLite. We do not have access to your health data, and we never sell or share it with third parties.
        </Text>

        <Text style={styles.heading}>What We Collect</Text>
        <Text style={styles.body}>
          {'•'} Anonymous usage analytics (which features are used, crash reports){'\n'}
          {'•'} Subscription status (managed by Apple/Google){'\n'}
          {'•'} Email address (only if you create an account for cloud backup){'\n\n'}
          We do NOT collect:{'\n'}
          {'•'} Your medication names or dosages{'\n'}
          {'•'} Your emotion logs or mood data{'\n'}
          {'•'} Your routine steps or completion history{'\n'}
          {'•'} Your brain dump entries or task lists{'\n'}
          {'•'} Any health information whatsoever
        </Text>

        <Text style={styles.heading}>Cloud Backup (Optional)</Text>
        <Text style={styles.body}>
          If you choose to enable cloud backup, your data is encrypted end-to-end before leaving your device. We cannot read your backed-up data. You can delete your cloud backup at any time from Settings.
        </Text>

        <Text style={styles.heading}>Notifications</Text>
        <Text style={styles.body}>
          Notification content (medication names, routine steps) is generated and displayed locally on your device. We never see the content of your notifications.
        </Text>

        <Text style={styles.heading}>Analytics</Text>
        <Text style={styles.body}>
          We use anonymous, aggregated analytics to understand which features help people most. This data cannot be traced back to you. You can opt out of analytics entirely in Settings → Privacy.
        </Text>

        <Text style={styles.heading}>Children</Text>
        <Text style={styles.body}>
          FocusFlow is designed for adults (18+). The Pro tier includes family profiles for parents managing routines for children with ADHD, but the parent controls all data. We do not knowingly collect data from children under 13.
        </Text>

        <Text style={styles.heading}>Data Deletion</Text>
        <Text style={styles.body}>
          You can delete all your data at any time from Settings → Data → Delete All Data. This permanently removes everything from your device. If you have cloud backup enabled, you can also delete your cloud data from the same screen.
        </Text>

        <Text style={styles.heading}>Changes to This Policy</Text>
        <Text style={styles.body}>
          We will notify you of any material changes to this policy through an in-app notification at least 30 days before the changes take effect. We will never retroactively change how we handle data you have already shared with us.
        </Text>

        <Text style={styles.heading}>Contact</Text>
        <Text style={styles.body}>
          Questions about your privacy? Email us at privacy@focusflow.app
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
  content: { paddingHorizontal: SPACING.lg },
  updated: { fontSize: FONT_SIZES.default.caption, color: COLORS.light.textMuted, marginBottom: SPACING.xl },
  heading: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary, marginTop: SPACING.xl, marginBottom: SPACING.sm },
  body: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textSecondary, lineHeight: 24 },
});
