import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  FlatList,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
  FONT_SIZES,
  FONT_WEIGHTS,
  DEFAULT_MORNING_STEPS,
} from '../../src/constants/theme';
import { MedicationProfile } from '../../src/types';
import medicationsData from '../../src/data/medications.json';

// ── Morning mini-routine ──────────────────────────────────────
function MorningAction({ onDone }: { onDone: () => void }) {
  const steps = DEFAULT_MORNING_STEPS.slice(0, 3); // Just first 3 for onboarding
  const [currentStep, setCurrentStep] = useState(0);
  const [started, setStarted] = useState(false);

  if (!started) {
    return (
      <View style={styles.actionContainer}>
        <Text style={styles.actionTitle}>Your morning routine</Text>
        <Text style={styles.actionSubtitle}>3 steps. Ready when you are.</Text>
        {steps.map((step, i) => (
          <View key={i} style={styles.miniStep}>
            <Text style={styles.miniStepNumber}>{i + 1}</Text>
            <Text style={styles.miniStepTitle}>{step.title}</Text>
            <Text style={styles.miniStepDuration}>{step.estimatedMinutes} min</Text>
          </View>
        ))}
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => setStarted(true)}
          accessibilityLabel="Start routine"
        >
          <Text style={styles.actionButtonText}>Start Routine</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (currentStep >= steps.length) {
    onDone();
    return null;
  }

  const step = steps[currentStep];
  return (
    <View style={styles.actionContainer}>
      <Text style={styles.activeStepLabel}>
        Step {currentStep + 1} of {steps.length}
      </Text>
      <Text style={styles.activeStepTitle}>{step.title}</Text>
      <Text style={styles.activeStepDuration}>~{step.estimatedMinutes} min</Text>
      <View style={styles.stepActions}>
        <TouchableOpacity
          style={styles.doneButton}
          onPress={() => setCurrentStep((s) => s + 1)}
          accessibilityLabel={`Complete ${step.title}`}
        >
          <Text style={styles.doneButtonText}>Done</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.skipStepButton}
          onPress={() => setCurrentStep((s) => s + 1)}
          accessibilityLabel={`Skip ${step.title}`}
        >
          <Text style={styles.skipStepText}>Skip</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ── Medication quick-add ──────────────────────────────────────
function MedicationAction({ onDone }: { onDone: () => void }) {
  const [selected, setSelected] = useState<MedicationProfile | null>(null);

  if (!selected) {
    return (
      <View style={styles.actionContainer}>
        <Text style={styles.actionTitle}>What do you take?</Text>
        <Text style={styles.actionSubtitle}>Tap to add. You can change this later.</Text>
        <FlatList
          data={medicationsData.medications as MedicationProfile[]}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.medItem}
              onPress={() => setSelected(item)}
              accessibilityLabel={`Select ${item.brandName}`}
            >
              <Text style={styles.medItemName}>{item.brandName}</Text>
              <Text style={styles.medItemGeneric}>{item.genericName}</Text>
            </TouchableOpacity>
          )}
        />
      </View>
    );
  }

  return (
    <View style={styles.actionContainer}>
      <Text style={styles.actionTitle}>💊 {selected.brandName} added</Text>
      <Text style={styles.actionSubtitle}>
        Reminder set for 8:00 AM. You can change the time in settings.
      </Text>
      <TouchableOpacity
        style={styles.actionButton}
        onPress={onDone}
        accessibilityLabel="Continue"
      >
        <Text style={styles.actionButtonText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );
}

// ── Timer quick-start ─────────────────────────────────────────
function TimerAction({ onDone }: { onDone: () => void }) {
  const [seconds, setSeconds] = useState(10); // Short demo timer
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (running && seconds > 0) {
      intervalRef.current = setInterval(() => {
        setSeconds((s) => {
          if (s <= 1) {
            setRunning(false);
            if (intervalRef.current) clearInterval(intervalRef.current);
            onDone();
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  return (
    <View style={styles.actionContainer}>
      <Text style={styles.actionTitle}>Quick timer</Text>
      <Text style={styles.actionSubtitle}>Try a 10-second demo</Text>
      <Text style={styles.timerDisplay}>
        0:{seconds.toString().padStart(2, '0')}
      </Text>
      {!running ? (
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => setRunning(true)}
          accessibilityLabel="Start timer"
        >
          <Text style={styles.actionButtonText}>Start</Text>
        </TouchableOpacity>
      ) : (
        <Text style={styles.timerRunning}>Running...</Text>
      )}
    </View>
  );
}

// ── Unstuck quick-action ──────────────────────────────────────
function UnstuckAction({ onDone }: { onDone: () => void }) {
  const [task, setTask] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    onDone();
    return null;
  }

  return (
    <View style={styles.actionContainer}>
      <Text style={styles.actionTitle}>What's one thing on your mind?</Text>
      <Text style={styles.actionSubtitle}>
        Just one. Capture it before it vanishes.
      </Text>
      <TextInput
        style={styles.taskInput}
        placeholder="e.g., Reply to that email"
        placeholderTextColor={COLORS.light.textMuted}
        value={task}
        onChangeText={setTask}
        accessibilityLabel="Enter a task"
        autoFocus
      />
      <TouchableOpacity
        style={[styles.actionButton, !task.trim() && styles.actionButtonDisabled]}
        onPress={() => {
          if (task.trim()) setSubmitted(true);
        }}
        disabled={!task.trim()}
        accessibilityLabel="Capture this task"
      >
        <Text style={styles.actionButtonText}>Capture It</Text>
      </TouchableOpacity>
    </View>
  );
}

// ── Main screen ───────────────────────────────────────────────
export default function FirstActionScreen() {
  const params = useLocalSearchParams<{ focus?: string }>();
  const focus = params.focus ?? 'morning';
  const [actionComplete, setActionComplete] = useState(false);

  if (actionComplete) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.successContainer}>
          <Text style={styles.successEmoji}>✨</Text>
          <Text style={styles.successTitle}>
            That was under 60 seconds.
          </Text>
          <Text style={styles.successMessage}>
            This app works with your brain,{'\n'}not against it.
          </Text>
          <TouchableOpacity
            style={styles.exploreButton}
            onPress={() => router.replace('/(tabs)/my-day')}
            accessibilityLabel="Explore the app"
          >
            <Text style={styles.exploreButtonText}>Explore the app</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const renderAction = () => {
    switch (focus) {
      case 'morning':
      case 'my-day':
        return <MorningAction onDone={() => setActionComplete(true)} />;
      case 'medication':
      case 'meds':
        return <MedicationAction onDone={() => setActionComplete(true)} />;
      case 'time':
        return <TimerAction onDone={() => setActionComplete(true)} />;
      case 'stuck':
      case 'unstuck':
        return <UnstuckAction onDone={() => setActionComplete(true)} />;
      default:
        return <MorningAction onDone={() => setActionComplete(true)} />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {renderAction()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.light.bgPrimary,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xxl,
  },
  actionContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  actionTitle: {
    fontSize: FONT_SIZES.default.h1,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.light.textPrimary,
    marginBottom: SPACING.sm,
  },
  actionSubtitle: {
    fontSize: FONT_SIZES.default.body,
    color: COLORS.light.textSecondary,
    marginBottom: SPACING.xl,
  },
  actionButton: {
    backgroundColor: COLORS.light.accentPrimary,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    marginTop: SPACING.xl,
    minHeight: 56,
    justifyContent: 'center',
  },
  actionButtonDisabled: {
    backgroundColor: COLORS.light.bgSecondary,
  },
  actionButtonText: {
    fontSize: FONT_SIZES.default.h3,
    fontWeight: FONT_WEIGHTS.semibold,
    color: '#FFFFFF',
  },

  // Mini routine steps
  miniStep: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.light.cardBg,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    marginBottom: SPACING.sm,
    gap: SPACING.md,
    minHeight: 56,
  },
  miniStepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.light.accentPrimary + '20',
    color: COLORS.light.accentPrimary,
    textAlign: 'center',
    lineHeight: 28,
    fontSize: FONT_SIZES.default.bodySmall,
    fontWeight: FONT_WEIGHTS.semibold,
    overflow: 'hidden',
  },
  miniStepTitle: {
    flex: 1,
    fontSize: FONT_SIZES.default.body,
    fontWeight: FONT_WEIGHTS.medium,
    color: COLORS.light.textPrimary,
  },
  miniStepDuration: {
    fontSize: FONT_SIZES.default.bodySmall,
    color: COLORS.light.textMuted,
  },

  // Active step
  activeStepLabel: {
    fontSize: FONT_SIZES.default.bodySmall,
    color: COLORS.light.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: SPACING.md,
  },
  activeStepTitle: {
    fontSize: 32,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.light.textPrimary,
    marginBottom: SPACING.sm,
  },
  activeStepDuration: {
    fontSize: FONT_SIZES.default.h3,
    color: COLORS.light.textSecondary,
    marginBottom: SPACING.xxl,
  },
  stepActions: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  doneButton: {
    flex: 2,
    backgroundColor: COLORS.light.accentSecondary + '30',
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    minHeight: 56,
    justifyContent: 'center',
  },
  doneButtonText: {
    fontSize: FONT_SIZES.default.h3,
    fontWeight: FONT_WEIGHTS.semibold,
    color: '#2D8A4E',
  },
  skipStepButton: {
    flex: 1,
    backgroundColor: COLORS.light.bgSecondary,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    minHeight: 56,
    justifyContent: 'center',
  },
  skipStepText: {
    fontSize: FONT_SIZES.default.body,
    fontWeight: FONT_WEIGHTS.medium,
    color: COLORS.light.textMuted,
  },

  // Medication items
  medItem: {
    backgroundColor: COLORS.light.cardBg,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    marginBottom: SPACING.sm,
    minHeight: 56,
    justifyContent: 'center',
  },
  medItemName: {
    fontSize: FONT_SIZES.default.body,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.textPrimary,
  },
  medItemGeneric: {
    fontSize: FONT_SIZES.default.bodySmall,
    color: COLORS.light.textSecondary,
    marginTop: 2,
  },

  // Timer
  timerDisplay: {
    fontSize: 64,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.light.accentPrimary,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
    marginVertical: SPACING.xxl,
  },
  timerRunning: {
    fontSize: FONT_SIZES.default.body,
    color: COLORS.light.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.lg,
  },

  // Task input
  taskInput: {
    borderWidth: 1,
    borderColor: COLORS.light.border,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    fontSize: FONT_SIZES.default.body,
    color: COLORS.light.textPrimary,
    minHeight: 56,
    backgroundColor: COLORS.light.cardBg,
  },

  // Success state
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  successEmoji: {
    fontSize: 64,
    marginBottom: SPACING.xl,
  },
  successTitle: {
    fontSize: FONT_SIZES.default.h1,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.light.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  successMessage: {
    fontSize: FONT_SIZES.default.h3,
    fontWeight: FONT_WEIGHTS.medium,
    color: COLORS.light.accentPrimary,
    textAlign: 'center',
    lineHeight: 28,
    marginBottom: SPACING.xxl,
  },
  exploreButton: {
    backgroundColor: COLORS.light.accentPrimary,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.xxl * 2,
    minHeight: 56,
    justifyContent: 'center',
  },
  exploreButtonText: {
    fontSize: FONT_SIZES.default.h3,
    fontWeight: FONT_WEIGHTS.semibold,
    color: '#FFFFFF',
  },
});
