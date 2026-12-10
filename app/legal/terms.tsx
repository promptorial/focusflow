import { ScrollView, Text, StyleSheet, SafeAreaView, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS } from '../../src/constants/theme';

export default function TermsScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} accessibilityLabel="Go back">
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Terms of Service</Text>
        <View style={{ width: 60 }} />
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.updated}>Last updated: December 2026</Text>

        <Text style={styles.heading}>Welcome</Text>
        <Text style={styles.body}>
          FocusFlow is a daily routine and medication tracking app designed for adults with ADHD. By using FocusFlow, you agree to these terms.
        </Text>

        <Text style={styles.heading}>What FocusFlow Is</Text>
        <Text style={styles.body}>
          FocusFlow is a personal organisation and tracking tool. It is NOT a medical device, and it does NOT provide medical advice. Always consult your doctor or psychiatrist about medication decisions. The pharmacokinetic curves shown in the app are educational approximations and should not be used to make medical decisions.
        </Text>

        <Text style={styles.heading}>Your Account</Text>
        <Text style={styles.body}>
          You can use FocusFlow without creating an account. If you create an account for cloud backup, you are responsible for keeping your login credentials secure. We recommend using a password manager.
        </Text>

        <Text style={styles.heading}>Subscriptions</Text>
        <Text style={styles.body}>
          FocusFlow offers a free tier with core features and paid subscription tiers with additional features. Subscriptions are managed through Apple App Store or Google Play Store. You can cancel at any time through your device settings. No cancellation fees, no retention maze, no tricks.{'\n\n'}
          Free trial: 7 days of Premium, then your plan reverts to Free unless you subscribe. We send a reminder before your trial ends.{'\n\n'}
          Refund policy: Request a refund within 7 days of any purchase through Apple or Google, no questions asked.
        </Text>

        <Text style={styles.heading}>Crisis Resources</Text>
        <Text style={styles.body}>
          FocusFlow includes links to crisis resources (988 Suicide & Crisis Lifeline, Crisis Text Line). These resources are always free and never gated behind a subscription. FocusFlow is not a crisis service and should not be used as one.
        </Text>

        <Text style={styles.heading}>Accessibility</Text>
        <Text style={styles.body}>
          We are committed to making FocusFlow accessible to all users. The app supports dynamic font sizes, high-contrast mode, colour-blind modes, reduced motion, and screen readers. If you encounter accessibility barriers, please contact us at accessibility@focusflow.app.
        </Text>

        <Text style={styles.heading}>Intellectual Property</Text>
        <Text style={styles.body}>
          Your data belongs to you. FocusFlow the app, its design, and its educational content are owned by FocusFlow Ltd. You may not copy, modify, or distribute the app or its content.
        </Text>

        <Text style={styles.heading}>Limitation of Liability</Text>
        <Text style={styles.body}>
          FocusFlow is provided as-is. We are not liable for any medical decisions made based on information in the app, missed medication reminders due to device settings or system restrictions, data loss on your device, or any indirect or consequential damages. Our total liability is limited to the amount you paid for FocusFlow in the 12 months before the claim.
        </Text>

        <Text style={styles.heading}>Changes</Text>
        <Text style={styles.body}>
          We may update these terms. Material changes will be communicated through an in-app notification at least 30 days in advance. Continued use after changes take effect means you accept the new terms.
        </Text>

        <Text style={styles.heading}>Contact</Text>
        <Text style={styles.body}>
          Questions? Email us at hello@focusflow.app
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
