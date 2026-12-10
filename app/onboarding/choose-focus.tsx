import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../src/constants/theme';
import { useSettingsStore } from '../../src/stores/useSettingsStore';
import { trackEvent } from '../../src/services/analytics';
import { hapticMedium } from '../../src/utils/haptics';

const OPTIONS = [
  { id: 'morning', emoji: '☀️', labelKey: 'onboarding.focusMorning', tab: 'my-day' },
  { id: 'medication', emoji: '💊', labelKey: 'onboarding.focusMedication', tab: 'meds' },
  { id: 'time', emoji: '⏰', labelKey: 'onboarding.focusTime', tab: 'time' },
  { id: 'stuck', emoji: '✨', labelKey: 'onboarding.focusStuck', tab: 'unstuck' },
];

export default function ChooseFocusScreen() {
  const { t } = useTranslation();
  const setOnboardingComplete = useSettingsStore((s) => s.setOnboardingComplete);

  const handleSelect = (tab: string) => {
    hapticMedium();
    // Mark onboarding as done so user isn't sent back here on next launch
    setOnboardingComplete(true);
    trackEvent('onboarding_focus_chosen', { focus: tab });
    trackEvent('onboarding_completed');
    router.replace(`/(tabs)/${tab}` as any);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('onboarding.chooseFocusTitle')}</Text>
          <Text style={styles.subtitle}>{t('onboarding.chooseFocusSubtitle')}</Text>
        </View>

        <View style={styles.options}>
          {OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.id}
              style={styles.optionCard}
              onPress={() => handleSelect(option.tab)}
              accessibilityLabel={t(option.labelKey)}
            >
              <Text style={styles.optionEmoji}>{option.emoji}</Text>
              <Text style={styles.optionLabel}>{t(option.labelKey)}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.light.bgPrimary,
  },
  content: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xxl,
  },
  header: {
    marginBottom: SPACING.xxl,
  },
  title: {
    fontSize: FONT_SIZES.default.h1,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.light.textPrimary,
    lineHeight: 36,
    marginBottom: SPACING.md,
  },
  subtitle: {
    fontSize: FONT_SIZES.default.body,
    color: COLORS.light.textSecondary,
  },
  options: {
    gap: SPACING.md,
  },
  optionCard: {
    backgroundColor: COLORS.light.cardBg,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    minHeight: 72,
  },
  optionEmoji: {
    fontSize: 32,
    width: 44,
    textAlign: 'center',
  },
  optionLabel: {
    fontSize: FONT_SIZES.default.h3,
    fontWeight: FONT_WEIGHTS.medium,
    color: COLORS.light.textPrimary,
    flex: 1,
  },
});
