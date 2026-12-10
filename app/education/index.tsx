import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { router } from 'expo-router';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS } from '../../src/constants/theme';
import { EducationStatus } from '../../src/types';
import { getFreeModules, getPremiumModules } from '../../src/data/education-modules';
import ModuleCard from '../../src/components/education/ModuleCard';

export default function EducationListScreen() {
  const freeModules = getFreeModules();
  const premiumModules = getPremiumModules();

  // Track progress locally for now — later: read from SQLite education_progress table
  const [progress, setProgress] = useState<Record<string, EducationStatus>>({});

  const getStatus = (moduleId: string): EducationStatus => {
    return progress[moduleId] || 'not_started';
  };

  const handleModulePress = (moduleId: string) => {
    // Mark as in-progress when opened
    setProgress((prev) => ({
      ...prev,
      [moduleId]: prev[moduleId] === 'completed' ? 'completed' : 'in_progress',
    }));
    router.push(`/education/${moduleId}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Learn</Text>
        <Text style={styles.subtitle}>
          Understand your brain. 5 minutes at a time.
        </Text>

        {/* Free modules */}
        <Text style={styles.sectionTitle}>Start Here</Text>
        {freeModules.map((module) => (
          <ModuleCard
            key={module.id}
            module={module}
            status={getStatus(module.id)}
            onPress={() => handleModulePress(module.id)}
          />
        ))}

        {/* Premium modules */}
        {premiumModules.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { marginTop: SPACING.xl }]}>
              Go Deeper
            </Text>
            {premiumModules.map((module) => (
              <ModuleCard
                key={module.id}
                module={module}
                status={getStatus(module.id)}
                onPress={() => handleModulePress(module.id)}
              />
            ))}
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.light.bgPrimary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
  },
  title: {
    fontSize: FONT_SIZES.default.h1,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.textPrimary,
    marginTop: SPACING.lg,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONT_SIZES.default.body,
    color: COLORS.light.textSecondary,
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.default.bodySmall,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: SPACING.md,
  },
});
