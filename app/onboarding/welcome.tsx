import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../src/constants/theme';
import { useSettingsStore } from '../../src/stores/useSettingsStore';
import { trackEvent } from '../../src/services/analytics';

export default function WelcomeScreen() {
  const { t } = useTranslation();
  const setOnboardingComplete = useSettingsStore((s) => s.setOnboardingComplete);

  const handleSkip = () => {
    setOnboardingComplete(true);
    trackEvent('onboarding_skipped');
    router.replace('/(tabs)/my-day');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.emoji}>🧠</Text>
          <Text style={styles.title}>
            {t('onboarding.welcomeTitle')}
          </Text>
          <Text style={styles.subtitle}>
            {t('onboarding.welcomeSubtitle')}
          </Text>
        </View>

        <View style={styles.bottom}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => {
              trackEvent('onboarding_started');
              router.push('/onboarding/choose-focus');
            }}
            accessibilityLabel={t('onboarding.letsGo')}
          >
            <Text style={styles.buttonText}>{t('onboarding.letsGo')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.skipButton}
            onPress={handleSkip}
            accessibilityLabel={t('onboarding.skipExplore')}
          >
            <Text style={styles.skipText}>{t('onboarding.skipExplore')}</Text>
          </TouchableOpacity>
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
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xxl,
  },
  hero: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 64,
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: 32,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.light.textPrimary,
    textAlign: 'center',
    lineHeight: 42,
    marginBottom: SPACING.md,
  },
  subtitle: {
    fontSize: FONT_SIZES.default.h2,
    fontWeight: FONT_WEIGHTS.medium,
    color: COLORS.light.accentPrimary,
    textAlign: 'center',
  },
  bottom: {
    gap: SPACING.md,
  },
  button: {
    backgroundColor: COLORS.light.accentPrimary,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.lg + 2,
    alignItems: 'center',
    minHeight: 56,
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: FONT_SIZES.default.h3,
    fontWeight: FONT_WEIGHTS.semibold,
    color: '#FFFFFF',
  },
  skipButton: {
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  skipText: {
    fontSize: FONT_SIZES.default.bodySmall,
    color: COLORS.light.textMuted,
  },
});
