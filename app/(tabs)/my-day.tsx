import { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../src/constants/theme';
import { StepStatus } from '../../src/types';
import { useRoutineStore } from '../../src/stores/useRoutineStore';
import { useBadBrainDay } from '../../src/hooks/useBadBrainDay';
import { useDayMode } from '../../src/hooks/useDayMode';
import BadBrainDayBanner from '../../src/components/modes/BadBrainDayBanner';
import DayModeSwitcher from '../../src/components/modes/DayModeSwitcher';
import WeeklyInsightCard from '../../src/components/insights/WeeklyInsightCard';
import TransitionBridge from '../../src/components/routine/TransitionBridge';
import RoutineEditor from '../../src/components/routine/RoutineEditor';
import AddRoutineModal from '../../src/components/routine/AddRoutineModal';
import EmptyState from '../../src/components/ui/EmptyState';
import ErrorBoundary from '../../src/components/ui/ErrorBoundary';
import { generateWeeklyInsights, type Insight } from '../../src/services/insights';
import { useAccessibility } from '../../src/context/AccessibilityContext';
import { useResponsive } from '../../src/hooks/useResponsive';
import { hapticMedium, hapticSuccess, hapticWarning } from '../../src/utils/haptics';
import { trackEvent } from '../../src/services/analytics';

// -- Step data shape used in this screen --
interface StepData {
  id: string;
  title: string;
  estimatedMinutes: number;
  status: StepStatus;
  actualMinutes: number | null;
  startedAt: string | null;
}

// -- Inline step card (uses the screen's specific StepData shape) --
function StepCard({
  step,
  isActive,
  onStart,
  onComplete,
  onSkip,
}: {
  step: StepData;
  isActive: boolean;
  onStart: () => void;
  onComplete: () => void;
  onSkip: () => void;
}) {
  const bgColor =
    step.status === 'completed'
      ? COLORS.light.accentSecondary + '20'
      : step.status === 'skipped'
      ? COLORS.light.bgSecondary
      : isActive
      ? COLORS.light.surfaceTimer
      : COLORS.light.cardBg;

  const borderColor = isActive ? COLORS.light.accentPrimary : 'transparent';

  return (
    <View
      style={[styles.stepCard, { backgroundColor: bgColor, borderColor }]}
      accessibilityLabel={`${step.title}, ${step.estimatedMinutes} minutes, ${step.status}`}
    >
      <View style={styles.stepHeader}>
        <View style={styles.stepInfo}>
          {step.status === 'completed' && <Text style={styles.stepCheckmark}>✓</Text>}
          <Text
            style={[
              styles.stepTitle,
              step.status === 'completed' && styles.stepTitleCompleted,
              step.status === 'skipped' && styles.stepTitleSkipped,
            ]}
          >
            {step.title}
          </Text>
        </View>
        <Text style={styles.stepDuration}>{step.estimatedMinutes} min</Text>
      </View>

      {step.status === 'pending' && !isActive && (
        <TouchableOpacity style={styles.startButton} onPress={onStart} accessibilityLabel={`Start ${step.title}`}>
          <Text style={styles.startButtonText}>Start</Text>
        </TouchableOpacity>
      )}

      {isActive && step.status === 'in_progress' && (
        <View style={styles.activeActions}>
          <TouchableOpacity style={[styles.actionButton, styles.completeButton]} onPress={onComplete} accessibilityLabel={`Complete ${step.title}`}>
            <Text style={styles.completeButtonText}>Done</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionButton, styles.skipButton]} onPress={onSkip} accessibilityLabel={`Skip ${step.title}`}>
            <Text style={styles.skipButtonText}>Skip</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

// -- Progress dots --
function ProgressDots({ steps, activeIndex }: { steps: StepData[]; activeIndex: number }) {
  return (
    <View style={styles.dotsContainer} accessibilityLabel={`Progress: ${steps.filter((s) => s.status === 'completed').length} of ${steps.length} steps done`}>
      {steps.map((step, index) => (
        <View
          key={step.id}
          style={[
            styles.dot,
            step.status === 'completed' && styles.dotCompleted,
            step.status === 'skipped' && styles.dotSkipped,
            index === activeIndex && step.status === 'in_progress' && styles.dotActive,
          ]}
        />
      ))}
    </View>
  );
}

// ============================================================
// My Day Screen
// ============================================================

export default function MyDayScreen() {
  const { colors, fontSizes } = useAccessibility();
  const { isTablet, contentWidth } = useResponsive();
  const [activeRoutineIndex, setActiveRoutineIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showTransition, setShowTransition] = useState(false);
  const [transitionFrom, setTransitionFrom] = useState('');
  const [transitionTo, setTransitionTo] = useState('');
  const [transitionToMinutes, setTransitionToMinutes] = useState(0);
  const [dismissedInsight, setDismissedInsight] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [showAddRoutine, setShowAddRoutine] = useState(false);

  const { isBadBrainDay, activateBadBrainDay, deactivateBadBrainDay, getSimplifiedRoutine } = useBadBrainDay();
  const { currentDayMode, setDayMode } = useDayMode();

  const routines = useRoutineStore((s) => s.routines);
  const todayLogs = useRoutineStore((s) => s.todayLogs);
  const activeStepId = useRoutineStore((s) => s.activeStepId);
  const startRoutine = useRoutineStore((s) => s.startRoutine);
  const startStep = useRoutineStore((s) => s.startStep);
  const completeStep = useRoutineStore((s) => s.completeStep);
  const skipStep = useRoutineStore((s) => s.skipStep);
  const updateRoutine = useRoutineStore((s) => s.updateRoutine);
  const createRoutine = useRoutineStore((s) => s.createRoutine);

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  // Weekly insight — show on Sundays
  const weeklyInsight: Insight | null = useMemo(() => {
    if (dismissedInsight) return null;
    const day = currentTime.getDay();
    if (day !== 0) return null;

    const routineLogEntries = Object.entries(todayLogs).map(([routineId, data]) => ({
      routineId,
      date: data.log.date,
      completedSteps: data.stepLogs.filter((sl) => sl.status === 'completed').length,
      totalSteps: data.stepLogs.length,
    }));

    const insights = generateWeeklyInsights({
      medicationLogs: [],
      emotionLogs: [],
      routineLogs: routineLogEntries,
      timerSessions: [],
    });
    return insights[0] ?? null;
  }, [currentTime, dismissedInsight, todayLogs]);

  const currentRoutine = routines[activeRoutineIndex] ?? routines[0] ?? null;

  const steps: StepData[] = useMemo(() => {
    if (!currentRoutine) return [];
    const routineSteps = isBadBrainDay
      ? getSimplifiedRoutine(currentRoutine.steps)
      : currentRoutine.steps;
    const logData = todayLogs[currentRoutine.id];
    return routineSteps.map((step) => {
      const stepLog = logData?.stepLogs.find((sl) => sl.stepId === step.id);
      return {
        id: step.id,
        title: step.title,
        estimatedMinutes: step.estimatedMinutes,
        status: (stepLog?.status ?? 'pending') as StepStatus,
        actualMinutes: stepLog?.actualMinutes ?? null,
        startedAt: stepLog?.startedAt ?? null,
      };
    });
  }, [currentRoutine, todayLogs, isBadBrainDay]);

  const activeStepIndex = steps.findIndex((s) => s.id === activeStepId);
  const completedCount = steps.filter((s) => s.status === 'completed').length;
  const isRoutineFinished =
    steps.length > 0 && steps.every((s) => s.status === 'completed' || s.status === 'skipped');

  const handleStart = (index: number) => {
    if (!currentRoutine) return;
    hapticMedium();
    if (!todayLogs[currentRoutine.id]) {
      trackEvent('routine_started');
      startRoutine(currentRoutine.id);
    } else {
      startStep(steps[index].id);
    }
  };

  const handleComplete = (index: number) => {
    completeStep(steps[index].id);
    const nextPendingIndex = steps.findIndex((s, i) => i > index && s.status === 'pending');
    if (nextPendingIndex !== -1) {
      setTransitionFrom(steps[index].title);
      setTransitionTo(steps[nextPendingIndex].title);
      setTransitionToMinutes(steps[nextPendingIndex].estimatedMinutes);
      setShowTransition(true);
    } else if (isRoutineFinished || index === steps.length - 1) {
      trackEvent('routine_completed');
    }
  };

  const handleSkip = (index: number) => {
    skipStep(steps[index].id);
  };

  const timeString = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <ErrorBoundary fallbackMessage="Couldn't load your routines. Try restarting the app.">
      <SafeAreaView style={[styles.container, { backgroundColor: colors.bgPrimary }, isTablet && { alignItems: 'center' }]}>
        <View style={[styles.clockBar, isTablet && { width: contentWidth, maxWidth: 600 }]}>
          <Text style={[styles.clockText, { color: colors.textSecondary }]}>{timeString}</Text>
        </View>

        <ScrollView
          style={[styles.scrollView, isTablet && { width: contentWidth, maxWidth: 600 }]}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {isBadBrainDay && <BadBrainDayBanner onExit={deactivateBadBrainDay} />}

          <Text style={[styles.greeting, { color: colors.textPrimary, fontSize: fontSizes.h1 }]}>
            {currentTime.getHours() < 12
              ? 'Good morning'
              : currentTime.getHours() < 17
              ? 'Good afternoon'
              : 'Good evening'}
          </Text>

          <DayModeSwitcher
            currentMode={currentDayMode}
            onModeChange={(mode) => {
              if (mode === 'bad_brain_day') {
                activateBadBrainDay();
                trackEvent('bad_brain_day_activated');
              } else {
                if (isBadBrainDay) deactivateBadBrainDay();
                setDayMode(mode);
                trackEvent('day_mode_changed', { mode });
              }
            }}
          />

          {weeklyInsight && (
            <TouchableOpacity onPress={() => setDismissedInsight(true)} style={styles.insightDismiss} accessibilityLabel="Dismiss weekly insight">
              <WeeklyInsightCard insight={weeklyInsight} />
            </TouchableOpacity>
          )}

          {/* Routine selector */}
          <View style={styles.routineHeader}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.routineTabsContent}>
              {routines.map((routine, idx) => (
                <TouchableOpacity
                  key={routine.id}
                  style={[styles.routineTab, activeRoutineIndex === idx && styles.routineTabActive]}
                  onPress={() => setActiveRoutineIndex(idx)}
                  accessibilityLabel={`${routine.name} routine`}
                  accessibilityState={{ selected: activeRoutineIndex === idx }}
                >
                  <Text style={[styles.routineTabText, activeRoutineIndex === idx && styles.routineTabTextActive]}>
                    {routine.type === 'morning' ? '☀️ ' : routine.type === 'evening' ? '🌙 ' : '📋 '}
                    {routine.name}
                  </Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity style={styles.addRoutineTab} onPress={() => setShowAddRoutine(true)} accessibilityLabel="Add a new routine">
                <Text style={styles.addRoutineTabText}>+ Add</Text>
              </TouchableOpacity>
            </ScrollView>
            {currentRoutine && (
              <TouchableOpacity style={styles.editButton} onPress={() => setShowEditor(true)} accessibilityLabel="Edit current routine">
                <Text style={styles.editButtonText}>{'✏️'}</Text>
              </TouchableOpacity>
            )}
          </View>

          <ProgressDots steps={steps} activeIndex={activeStepIndex} />

          {isRoutineFinished ? (
            <View style={styles.completionCard}>
              <Text style={styles.completionEmoji}>🎉</Text>
              <Text style={styles.completionText}>
                You did {completedCount} thing{completedCount !== 1 ? 's' : ''}. That counts.
              </Text>
            </View>
          ) : completedCount > 0 ? (
            <Text style={styles.progressText}>
              {completedCount} done so far. Keep going, or don't — it all counts.
            </Text>
          ) : routines.length === 0 ? (
            <EmptyState
              emoji="☀️"
              title="No routines yet"
              message="Start with a morning routine — even just 2-3 steps. You can always change it later."
              actionLabel="Create a Routine"
              onAction={() => setShowAddRoutine(true)}
            />
          ) : null}

          {steps.map((step, index) => (
            <StepCard
              key={step.id}
              step={step}
              isActive={index === activeStepIndex}
              onStart={() => handleStart(index)}
              onComplete={() => handleComplete(index)}
              onSkip={() => handleSkip(index)}
            />
          ))}

          {activeStepIndex === -1 && !isRoutineFinished && steps.length > 0 && (
            <TouchableOpacity style={styles.startAllButton} onPress={() => handleStart(0)} accessibilityLabel="Start routine">
              <Text style={styles.startAllText}>Start Routine</Text>
            </TouchableOpacity>
          )}

          <View style={{ height: 100 }} />
        </ScrollView>

        <TransitionBridge
          visible={showTransition}
          completedStep={transitionFrom}
          nextStep={transitionTo}
          nextStepMinutes={transitionToMinutes}
          onReady={() => setShowTransition(false)}
          onSkip={() => setShowTransition(false)}
        />

        {currentRoutine && (
          <RoutineEditor
            routineName={currentRoutine.name}
            steps={currentRoutine.steps}
            onSave={(name, updatedSteps) => {
              updateRoutine(currentRoutine.id, name, updatedSteps);
              setShowEditor(false);
            }}
            onCancel={() => setShowEditor(false)}
            visible={showEditor}
          />
        )}

        <AddRoutineModal
          visible={showAddRoutine}
          onClose={() => setShowAddRoutine(false)}
          onCreate={(name) => {
            createRoutine(name, 'custom', []);
            setShowAddRoutine(false);
            setActiveRoutineIndex(routines.length);
            setTimeout(() => setShowEditor(true), 300);
          }}
        />
      </SafeAreaView>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.light.bgPrimary },
  clockBar: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.sm, paddingBottom: SPACING.xs, alignItems: 'flex-end' },
  clockText: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, fontWeight: FONT_WEIGHTS.medium, fontVariant: ['tabular-nums'] },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: SPACING.lg },
  greeting: { fontSize: FONT_SIZES.default.h1, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary, marginBottom: SPACING.lg, marginTop: SPACING.sm },
  insightDismiss: { marginBottom: SPACING.lg },
  // Routine tabs
  routineHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.md, gap: SPACING.sm },
  routineTabsContent: { flexDirection: 'row', gap: SPACING.sm, paddingRight: SPACING.md },
  routineTab: { paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md, borderRadius: BORDER_RADIUS.md, backgroundColor: COLORS.light.bgSecondary },
  routineTabActive: { backgroundColor: COLORS.light.accentPrimary + '20', borderWidth: 1, borderColor: COLORS.light.accentPrimary },
  routineTabText: { fontSize: FONT_SIZES.default.bodySmall, fontWeight: FONT_WEIGHTS.medium, color: COLORS.light.textSecondary },
  routineTabTextActive: { color: COLORS.light.accentPrimary, fontWeight: FONT_WEIGHTS.semibold },
  addRoutineTab: { paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md, borderRadius: BORDER_RADIUS.md, borderWidth: 1, borderColor: COLORS.light.accentPrimary + '40', borderStyle: 'dashed' },
  addRoutineTabText: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.accentPrimary, fontWeight: FONT_WEIGHTS.medium },
  editButton: { padding: SPACING.sm },
  editButtonText: { fontSize: 18 },
  // Progress dots
  dotsContainer: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: SPACING.lg },
  dot: { width: 10, height: 10, borderRadius: 5, borderWidth: 2, borderColor: COLORS.light.border, backgroundColor: 'transparent' },
  dotCompleted: { backgroundColor: COLORS.light.accentSecondary, borderColor: COLORS.light.accentSecondary },
  dotSkipped: { backgroundColor: COLORS.light.textMuted, borderColor: COLORS.light.textMuted },
  dotActive: { backgroundColor: COLORS.light.accentPrimary, borderColor: COLORS.light.accentPrimary },
  // Completion
  progressText: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, textAlign: 'center', marginBottom: SPACING.lg },
  completionCard: { backgroundColor: COLORS.light.accentSecondary + '20', borderRadius: BORDER_RADIUS.lg, padding: SPACING.xl, alignItems: 'center', marginBottom: SPACING.lg },
  completionEmoji: { fontSize: 36, marginBottom: SPACING.sm },
  completionText: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary, textAlign: 'center' },
  // Step cards
  stepCard: { backgroundColor: COLORS.light.cardBg, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, marginBottom: SPACING.md, borderWidth: 2, borderColor: 'transparent', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  stepHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stepInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  stepCheckmark: { fontSize: 16, color: COLORS.light.accentSecondary, marginRight: SPACING.sm, fontWeight: FONT_WEIGHTS.bold },
  stepTitle: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.medium, color: COLORS.light.textPrimary },
  stepTitleCompleted: { color: COLORS.light.textSecondary },
  stepTitleSkipped: { color: COLORS.light.textMuted },
  stepDuration: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textMuted },
  startButton: { marginTop: SPACING.md, paddingVertical: SPACING.sm, paddingHorizontal: SPACING.lg, borderRadius: BORDER_RADIUS.md, backgroundColor: COLORS.light.accentPrimary + '15', alignSelf: 'flex-start' },
  startButtonText: { fontSize: FONT_SIZES.default.bodySmall, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.accentPrimary },
  activeActions: { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.md },
  actionButton: { flex: 1, paddingVertical: SPACING.md, borderRadius: BORDER_RADIUS.md, alignItems: 'center', minHeight: 44, justifyContent: 'center' },
  completeButton: { backgroundColor: COLORS.light.accentSecondary + '30' },
  completeButtonText: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.semibold, color: '#2D8A4E' },
  skipButton: { backgroundColor: COLORS.light.bgSecondary },
  skipButtonText: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.medium, color: COLORS.light.textMuted },
  startAllButton: { backgroundColor: COLORS.light.accentPrimary, borderRadius: BORDER_RADIUS.lg, paddingVertical: SPACING.lg, alignItems: 'center', marginTop: SPACING.lg, minHeight: 56, justifyContent: 'center' },
  startAllText: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: '#FFFFFF' },
});
