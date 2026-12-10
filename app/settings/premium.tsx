import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { router } from 'expo-router';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../src/constants/theme';
import { PRICING, getSubscriptionStatus, startFreeTrial, cancelSubscription, restorePurchases, SubscriptionStatus } from '../../src/services/purchases';
import MedicalDisclaimer from '../../src/components/ui/MedicalDisclaimer';
import { trackEvent } from '../../src/services/analytics';

const FEATURES = [
  { emoji: '📊', title: 'Medication insights', desc: 'See when your meds peak and wear off with interactive curves' },
  { emoji: '📈', title: 'Weekly pattern reports', desc: 'Discover how medication, mood, and routines connect' },
  { emoji: '📋', title: 'Doctor-ready reports', desc: 'Generate PDF reports with your medication and symptom data' },
  { emoji: '⏱', title: 'Estimation trainer', desc: 'Build your time-perception skills with real feedback' },
  { emoji: '🗺', title: 'Departure calculator', desc: 'Never be late — backward-chain from your appointment' },
  { emoji: '🧩', title: 'Guided task breakdown', desc: 'Break overwhelming tasks into tiny, startable steps' },
  { emoji: '💜', title: 'Emotion patterns', desc: 'Track mood-medication correlations and identify triggers' },
  { emoji: '📚', title: 'Premium education', desc: 'Deep-dive modules on relationships, work, sleep, and more' },
  { emoji: '🔔', title: 'Advanced reminders', desc: 'Three-tier escalating reminders that break through hyperfocus' },
];

type PlanSelection = 'monthly' | 'annual' | null;

export default function PremiumScreen() {
  const [status, setStatus] = useState<SubscriptionStatus | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<PlanSelection>('annual');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getSubscriptionStatus().then(setStatus);
  }, []);

  const handleSubscribe = async () => {
    setLoading(true);
    trackEvent('paywall_shown', { plan: selectedPlan ?? 'none' });
    // In production: open RevenueCat paywall or native IAP flow
    // For MVP: start free trial
    await startFreeTrial();
    const updated = await getSubscriptionStatus();
    setStatus(updated);
    setLoading(false);
  };

  const handleCancel = async () => {
    await cancelSubscription();
    const updated = await getSubscriptionStatus();
    setStatus(updated);
  };

  const handleRestore = async () => {
    setLoading(true);
    try {
      const restored = await restorePurchases();
      setStatus(restored);
    } finally {
      setLoading(false);
    }
  };

  const isPremium = status?.tier !== 'free';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} accessibilityLabel="Go back">
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Premium</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {isPremium ? (
          // Active subscription view
          <View style={styles.activeCard}>
            <Text style={styles.activeEmoji}>✨</Text>
            <Text style={styles.activeTitle}>
              {status?.trialActive ? 'Free Trial Active' : 'Premium Active'}
            </Text>
            {status?.trialDaysRemaining != null && (
              <Text style={styles.activeSubtitle}>
                {status.trialDaysRemaining} days remaining
              </Text>
            )}
            {status?.expiresAt && (
              <Text style={styles.activeExpiry}>
                {status.trialActive ? 'Trial ends' : 'Renews'}: {new Date(status.expiresAt).toLocaleDateString()}
              </Text>
            )}
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleCancel}
              accessibilityLabel="Cancel subscription"
            >
              <Text style={styles.cancelText}>Cancel Subscription</Text>
            </TouchableOpacity>
            <Text style={styles.cancelHint}>
              Your free features stay. No questions asked.
            </Text>
          </View>
        ) : (
          <>
            {/* Value proposition */}
            <View style={styles.heroSection}>
              <Text style={styles.heroTitle}>Understand your brain{'\n'}at a deeper level</Text>
              <Text style={styles.heroSubtitle}>
                Everything free stays free. Premium adds the insights and tools that make the app truly yours.
              </Text>
            </View>

            {/* Plan selection */}
            <View style={styles.planSection}>
              <TouchableOpacity
                style={[styles.planCard, selectedPlan === 'annual' && styles.planCardSelected]}
                onPress={() => setSelectedPlan('annual')}
                accessibilityLabel="Annual plan, $49.99 per year"
                accessibilityState={{ selected: selectedPlan === 'annual' }}
              >
                <View style={styles.planBadge}>
                  <Text style={styles.planBadgeText}>Best value</Text>
                </View>
                <Text style={styles.planPrice}>${PRICING.premium.annualMonthly}/mo</Text>
                <Text style={styles.planBilled}>Billed ${PRICING.premium.annual}/year</Text>
                <Text style={styles.planSaving}>Save 40%</Text>
                <Text style={styles.planTrial}>7-day free trial</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.planCard, selectedPlan === 'monthly' && styles.planCardSelected]}
                onPress={() => setSelectedPlan('monthly')}
                accessibilityLabel="Monthly plan, $6.99 per month"
                accessibilityState={{ selected: selectedPlan === 'monthly' }}
              >
                <Text style={styles.planPrice}>${PRICING.premium.monthly}/mo</Text>
                <Text style={styles.planBilled}>Billed monthly</Text>
                <Text style={styles.planCancel}>Cancel anytime</Text>
              </TouchableOpacity>
            </View>

            {/* Subscribe button */}
            <TouchableOpacity
              style={styles.subscribeButton}
              onPress={handleSubscribe}
              disabled={loading}
              accessibilityLabel={selectedPlan === 'annual' ? 'Start 7-day free trial' : 'Subscribe for $6.99 per month'}
            >
              <Text style={styles.subscribeText}>
                {loading
                  ? 'Processing...'
                  : selectedPlan === 'annual'
                  ? 'Start 7-Day Free Trial'
                  : 'Subscribe — $6.99/month'}
              </Text>
            </TouchableOpacity>

            {/* Features list */}
            <Text style={styles.featuresTitle}>What you get</Text>
            {FEATURES.map((feature, index) => (
              <View key={index} style={styles.featureRow}>
                <Text style={styles.featureEmoji}>{feature.emoji}</Text>
                <View style={styles.featureInfo}>
                  <Text style={styles.featureTitle}>{feature.title}</Text>
                  <Text style={styles.featureDesc}>{feature.desc}</Text>
                </View>
              </View>
            ))}

            {/* Trust signals */}
            <View style={styles.trustSection}>
              <Text style={styles.trustItem}>✓ Cancel in one tap — no retention maze</Text>
              <Text style={styles.trustItem}>✓ Reminder before trial ends — we won't trick you</Text>
              <Text style={styles.trustItem}>✓ No ads in any tier, ever</Text>
              <Text style={styles.trustItem}>✓ Crisis support always free, never gated</Text>
              <Text style={styles.trustItem}>✓ Refund within 7 days, no questions asked</Text>
            </View>

            {/* Student discount note */}
            <View style={styles.studentNote}>
              <Text style={styles.studentTitle}>Student?</Text>
              <Text style={styles.studentText}>
                Get Premium for ${PRICING.student.monthly}/month with a valid .edu email.
              </Text>
            </View>

            {/* Restore Purchases — Apple requires this */}
            <TouchableOpacity
              style={styles.restoreButton}
              onPress={handleRestore}
              disabled={loading}
              accessibilityLabel="Restore previous purchases"
            >
              <Text style={styles.restoreText}>Restore Purchases</Text>
            </TouchableOpacity>
          </>
        )}

        {/* Medical disclaimer */}
        <MedicalDisclaimer variant="compact" />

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
  // Active subscription
  activeCard: { alignItems: 'center', paddingVertical: SPACING.xxl * 2, backgroundColor: COLORS.light.accentPrimary + '10', borderRadius: BORDER_RADIUS.xl, padding: SPACING.xl, marginBottom: SPACING.xl },
  activeEmoji: { fontSize: 48, marginBottom: SPACING.lg },
  activeTitle: { fontSize: FONT_SIZES.default.h2, fontWeight: FONT_WEIGHTS.bold, color: COLORS.light.textPrimary, marginBottom: SPACING.sm },
  activeSubtitle: { fontSize: FONT_SIZES.default.body, color: COLORS.light.accentPrimary, fontWeight: FONT_WEIGHTS.semibold, marginBottom: SPACING.sm },
  activeExpiry: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, marginBottom: SPACING.xl },
  cancelButton: { paddingVertical: SPACING.md, paddingHorizontal: SPACING.xl, borderRadius: BORDER_RADIUS.md, borderWidth: 1, borderColor: COLORS.light.textMuted },
  cancelText: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textSecondary },
  cancelHint: { fontSize: FONT_SIZES.default.caption, color: COLORS.light.textMuted, marginTop: SPACING.md },
  // Hero
  heroSection: { paddingVertical: SPACING.xl, alignItems: 'center' },
  heroTitle: { fontSize: 26, fontWeight: FONT_WEIGHTS.bold, color: COLORS.light.textPrimary, textAlign: 'center', lineHeight: 34, marginBottom: SPACING.md },
  heroSubtitle: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textSecondary, textAlign: 'center', lineHeight: 22 },
  // Plans
  planSection: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.lg },
  planCard: { flex: 1, backgroundColor: COLORS.light.cardBg, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, alignItems: 'center', borderWidth: 2, borderColor: 'transparent' },
  planCardSelected: { borderColor: COLORS.light.accentPrimary, backgroundColor: COLORS.light.accentPrimary + '08' },
  planBadge: { backgroundColor: COLORS.light.accentPrimary, borderRadius: BORDER_RADIUS.sm, paddingVertical: 2, paddingHorizontal: SPACING.sm, marginBottom: SPACING.sm },
  planBadgeText: { fontSize: 10, fontWeight: FONT_WEIGHTS.bold, color: '#FFFFFF', textTransform: 'uppercase' },
  planPrice: { fontSize: FONT_SIZES.default.h2, fontWeight: FONT_WEIGHTS.bold, color: COLORS.light.textPrimary },
  planBilled: { fontSize: FONT_SIZES.default.caption, color: COLORS.light.textSecondary, marginTop: 2 },
  planSaving: { fontSize: FONT_SIZES.default.caption, color: COLORS.light.accentPrimary, fontWeight: FONT_WEIGHTS.semibold, marginTop: 4 },
  planTrial: { fontSize: FONT_SIZES.default.caption, color: COLORS.light.accentSecondary, fontWeight: FONT_WEIGHTS.medium, marginTop: 4 },
  planCancel: { fontSize: FONT_SIZES.default.caption, color: COLORS.light.textMuted, marginTop: 4 },
  // Subscribe
  subscribeButton: { backgroundColor: COLORS.light.accentPrimary, borderRadius: BORDER_RADIUS.lg, paddingVertical: SPACING.lg + 2, alignItems: 'center', marginBottom: SPACING.xxl, minHeight: 56, justifyContent: 'center' },
  subscribeText: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: '#FFFFFF' },
  // Features
  featuresTitle: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary, marginBottom: SPACING.lg },
  featureRow: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.lg, alignItems: 'flex-start' },
  featureEmoji: { fontSize: 24, width: 32, textAlign: 'center', marginTop: 2 },
  featureInfo: { flex: 1 },
  featureTitle: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary, marginBottom: 2 },
  featureDesc: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, lineHeight: 20 },
  // Trust
  trustSection: { backgroundColor: COLORS.light.bgSecondary, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, marginTop: SPACING.lg, marginBottom: SPACING.lg, gap: SPACING.sm },
  trustItem: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, lineHeight: 20 },
  // Student
  studentNote: { backgroundColor: COLORS.light.accentPrimary + '10', borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, alignItems: 'center' },
  studentTitle: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.accentPrimary, marginBottom: SPACING.xs },
  studentText: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, textAlign: 'center' },
  // Restore
  restoreButton: { paddingVertical: SPACING.lg, alignItems: 'center', marginTop: SPACING.lg },
  restoreText: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.accentPrimary, fontWeight: FONT_WEIGHTS.medium },
});
