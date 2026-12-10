import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Modal,
} from 'react-native';
import Svg, { Circle as SvgCircle } from 'react-native-svg';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../src/constants/theme';
import { useTimerStore } from '../../src/stores/useTimerStore';
import { useResponsive } from '../../src/hooks/useResponsive';
import EstimationTrainer from '../../src/components/timer/EstimationTrainer';
import { useAccessibility } from '../../src/context/AccessibilityContext';
import DepartureCalculator from '../../src/components/timer/DepartureCalculator';
import SessionMap from '../../src/components/timer/SessionMap';
import HyperfocusCheckpoint from '../../src/components/timer/HyperfocusCheckpoint';

type TimeTab = 'timer' | 'departure' | 'estimation' | 'sessions';

const PRESETS = [
  { label: '5', seconds: 300 },
  { label: '10', seconds: 600 },
  { label: '15', seconds: 900 },
  { label: '25', seconds: 1500 },
  { label: '30', seconds: 1800 },
  { label: '45', seconds: 2700 },
  { label: '60', seconds: 3600 },
  { label: '90', seconds: 5400 },
];

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export default function TimeScreen() {
  const { colors, fontSizes } = useAccessibility();
  const [activeTab, setActiveTab] = useState<TimeTab>('timer');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customMinutes, setCustomMinutes] = useState('');
  const [showHyperfocus, setShowHyperfocus] = useState(false);
  const [hyperfocusShownAt, setHyperfocusShownAt] = useState(0);
  const [sessions, setSessions] = useState<Array<{
    taskName: string | null;
    startedAt: string;
    actualSeconds: number;
    mode: string;
  }>>([]);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const totalSeconds = useTimerStore((s) => s.totalSeconds);
  const remainingSeconds = useTimerStore((s) => s.remainingSeconds);
  const isRunning = useTimerStore((s) => s.isRunning);
  const startTimer = useTimerStore((s) => s.startTimer);
  const pauseTimer = useTimerStore((s) => s.pauseTimer);
  const resumeTimer = useTimerStore((s) => s.resumeTimer);
  const resetTimer = useTimerStore((s) => s.resetTimer);
  const tick = useTimerStore((s) => s.tick);

  const isComplete = remainingSeconds === 0 && totalSeconds > 0;
  const elapsedSeconds = totalSeconds - remainingSeconds;

  useEffect(() => {
    const clockInterval = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(clockInterval);
  }, []);

  // Tick the timer every second when running
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        tick();
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  // Hyperfocus checkpoint: show every 60 minutes
  useEffect(() => {
    if (isRunning && elapsedSeconds > 0) {
      const elapsedMinutes = Math.floor(elapsedSeconds / 60);
      const checkpointInterval = 60; // Every 60 minutes
      if (
        elapsedMinutes >= checkpointInterval &&
        elapsedMinutes % checkpointInterval === 0 &&
        elapsedMinutes !== hyperfocusShownAt
      ) {
        setShowHyperfocus(true);
        setHyperfocusShownAt(elapsedMinutes);
      }
    }
  }, [elapsedSeconds, isRunning, hyperfocusShownAt]);

  const handlePreset = (seconds: number) => {
    startTimer(seconds, 'shrinking-disk');
    pauseTimer();
  };

  const handleCustomStart = () => {
    const mins = parseInt(customMinutes, 10);
    if (mins > 0 && mins <= 480) {
      startTimer(mins * 60, 'shrinking-disk');
      pauseTimer();
      setShowCustomInput(false);
      setCustomMinutes('');
    }
  };

  const handleStartPause = () => {
    if (isComplete) {
      startTimer(totalSeconds, 'shrinking-disk');
      return;
    }
    if (isRunning) {
      pauseTimer();
    } else if (totalSeconds > 0) {
      if (remainingSeconds === 0) {
        startTimer(totalSeconds, 'shrinking-disk');
      } else {
        resumeTimer();
      }
    }
  };

  const handleReset = () => {
    resetTimer();
    setHyperfocusShownAt(0);
  };

  const handleTimerComplete = () => {
    // Add to today's sessions
    setSessions((prev) => [
      ...prev,
      {
        taskName: null,
        startedAt: new Date(Date.now() - totalSeconds * 1000).toISOString(),
        actualSeconds: totalSeconds,
        mode: 'focus',
      },
    ]);
  };

  // Track completions
  useEffect(() => {
    if (isComplete && totalSeconds > 0) {
      handleTimerComplete();
    }
  }, [isComplete]);

  // Responsive timer sizing
  const { timerSize, isTablet, contentWidth, screenPadding } = useResponsive();
  const svgSize = timerSize;
  const svgCenter = svgSize / 2;
  const radius = svgSize * 0.423; // ~110/260 ratio
  const circumference = 2 * Math.PI * radius;
  const progress = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
  const strokeDashoffset = circumference * (1 - progress);
  const isLowTime = remainingSeconds <= 60 && remainingSeconds > 0;

  const timeString = currentTime.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const TAB_OPTIONS: { key: TimeTab; label: string }[] = [
    { key: 'timer', label: 'Timer' },
    { key: 'departure', label: 'Departure' },
    { key: 'estimation', label: 'Estimate' },
    { key: 'sessions', label: 'Sessions' },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bgPrimary }, isTablet && { alignItems: 'center' as const }]}>
      <View style={[styles.clockBar, isTablet && { width: contentWidth, maxWidth: 600 }]}>
        <Text style={[styles.clockText, { color: colors.textSecondary }]}>{timeString}</Text>
      </View>

      <ScrollView style={isTablet ? { width: contentWidth, maxWidth: 600 } : undefined} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Time</Text>

        {/* Tab Selector */}
        <View style={styles.tabBar}>
          {TAB_OPTIONS.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, activeTab === tab.key && styles.tabActive]}
              onPress={() => setActiveTab(tab.key)}
              accessibilityLabel={`${tab.label} tab`}
              accessibilityState={{ selected: activeTab === tab.key }}
            >
              <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* TIMER TAB */}
        {activeTab === 'timer' && (
          <View style={styles.tabContent}>
            {/* Visual Timer */}
            <View style={styles.timerContainer}>
              <Svg width={svgSize} height={svgSize} viewBox={`0 0 ${svgSize} ${svgSize}`}>
                <SvgCircle
                  cx={svgCenter} cy={svgCenter} r={radius}
                  fill="none" stroke={colors.bgSecondary} strokeWidth={12}
                />
                <SvgCircle
                  cx={svgCenter} cy={svgCenter} r={radius}
                  fill="none"
                  stroke={
                    isComplete ? colors.accentSecondary
                    : isLowTime ? colors.accentWarm
                    : colors.accentPrimary
                  }
                  strokeWidth={12} strokeLinecap="round"
                  strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
                  transform={`rotate(-90, ${svgCenter}, ${svgCenter})`}
                />
              </Svg>
              <View style={styles.timerOverlay}>
                <Text
                  style={[
                    styles.timerText,
                    isLowTime && styles.timerTextWarning,
                    isComplete && styles.timerTextComplete,
                  ]}
                  accessibilityLabel={`${formatTime(remainingSeconds)} remaining`}
                >
                  {formatTime(remainingSeconds)}
                </Text>
                {isComplete && <Text style={styles.completeText}>Done!</Text>}
              </View>
            </View>

            {/* Controls */}
            <View style={styles.controls}>
              <TouchableOpacity
                style={[styles.controlButton, styles.resetButton]}
                onPress={handleReset}
                accessibilityLabel="Reset timer"
              >
                <Text style={styles.resetText}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.controlButton, styles.mainButton, isRunning && styles.pauseButton]}
                onPress={handleStartPause}
                accessibilityLabel={isRunning ? 'Pause timer' : 'Start timer'}
              >
                <Text style={styles.mainButtonText}>
                  {isComplete ? 'Restart' : isRunning ? 'Pause' : 'Start'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Presets */}
            <Text style={styles.presetsLabel}>Quick timers (minutes)</Text>
            <View style={styles.presets}>
              {PRESETS.map((preset) => (
                <TouchableOpacity
                  key={preset.seconds}
                  style={[
                    styles.presetButton,
                    totalSeconds === preset.seconds && !isRunning && styles.presetActive,
                  ]}
                  onPress={() => handlePreset(preset.seconds)}
                  accessibilityLabel={`Set timer to ${preset.label} minutes`}
                >
                  <Text
                    style={[
                      styles.presetText,
                      totalSeconds === preset.seconds && !isRunning && styles.presetTextActive,
                    ]}
                  >
                    {preset.label}
                  </Text>
                </TouchableOpacity>
              ))}
              {/* Custom button */}
              <TouchableOpacity
                style={[styles.presetButton, styles.customPresetButton]}
                onPress={() => setShowCustomInput(true)}
                accessibilityLabel="Set custom timer duration"
              >
                <Text style={styles.customPresetText}>Custom</Text>
              </TouchableOpacity>
            </View>

            {/* Custom Input Modal */}
            <Modal visible={showCustomInput} transparent animationType="fade">
              <View style={styles.modalOverlay}>
                <View style={styles.customCard}>
                  <Text style={styles.customTitle}>Custom Timer</Text>
                  <Text style={styles.customSubtitle}>How many minutes?</Text>
                  <TextInput
                    style={styles.customInput}
                    value={customMinutes}
                    onChangeText={(t) => setCustomMinutes(t.replace(/[^0-9]/g, ''))}
                    keyboardType="number-pad"
                    placeholder="e.g. 20"
                    placeholderTextColor={COLORS.light.textMuted}
                    maxLength={3}
                    autoFocus
                    accessibilityLabel="Minutes"
                  />
                  <View style={styles.customActions}>
                    <TouchableOpacity
                      style={styles.customCancel}
                      onPress={() => { setShowCustomInput(false); setCustomMinutes(''); }}
                    >
                      <Text style={styles.customCancelText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.customStart, !customMinutes && { opacity: 0.5 }]}
                      onPress={handleCustomStart}
                      disabled={!customMinutes}
                    >
                      <Text style={styles.customStartText}>Set Timer</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Modal>
          </View>
        )}

        {/* DEPARTURE TAB */}
        {activeTab === 'departure' && (
          <View style={styles.tabContent}>
            <DepartureCalculator onSetReminder={() => {}} />
          </View>
        )}

        {/* ESTIMATION TAB */}
        {activeTab === 'estimation' && (
          <View style={styles.tabContent}>
            <EstimationTrainer onComplete={(estimated, actual) => {
              setSessions((prev) => [
                ...prev,
                {
                  taskName: 'Estimation exercise',
                  startedAt: new Date().toISOString(),
                  actualSeconds: actual * 60,
                  mode: 'estimation',
                },
              ]);
            }} />
          </View>
        )}

        {/* SESSIONS TAB */}
        {activeTab === 'sessions' && (
          <View style={styles.tabContent}>
            {sessions.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>⏱</Text>
                <Text style={styles.emptyText}>No sessions today yet</Text>
                <Text style={styles.emptySubtext}>
                  Your completed timers and estimation exercises will appear here.
                </Text>
              </View>
            ) : (
              <SessionMap sessions={sessions} />
            )}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Hyperfocus Checkpoint */}
      <HyperfocusCheckpoint
        visible={showHyperfocus}
        elapsedMinutes={Math.floor(elapsedSeconds / 60)}
        taskName={null}
        onContinue={() => setShowHyperfocus(false)}
        onStop={() => {
          setShowHyperfocus(false);
          pauseTimer();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.light.bgPrimary },
  clockBar: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.sm, paddingBottom: SPACING.xs, alignItems: 'flex-end' },
  clockText: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, fontWeight: FONT_WEIGHTS.medium, fontVariant: ['tabular-nums'] },
  scrollContent: { paddingHorizontal: SPACING.lg, alignItems: 'center' },
  title: { fontSize: FONT_SIZES.default.h1, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary, marginBottom: SPACING.md, marginTop: SPACING.sm, alignSelf: 'flex-start' },

  // Tab bar
  tabBar: { flexDirection: 'row', backgroundColor: COLORS.light.bgSecondary, borderRadius: BORDER_RADIUS.md, padding: 3, marginBottom: SPACING.lg, alignSelf: 'stretch' },
  tab: { flex: 1, paddingVertical: SPACING.sm, alignItems: 'center', borderRadius: BORDER_RADIUS.sm },
  tabActive: { backgroundColor: COLORS.light.cardBg, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },
  tabText: { fontSize: FONT_SIZES.default.bodySmall, fontWeight: FONT_WEIGHTS.medium, color: COLORS.light.textMuted },
  tabTextActive: { color: COLORS.light.textPrimary, fontWeight: FONT_WEIGHTS.semibold },
  tabContent: { width: '100%' },

  // Timer
  timerContainer: { width: 260, height: 260, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.xl, alignSelf: 'center' },
  timerOverlay: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  timerText: { fontSize: FONT_SIZES.default.timer, fontWeight: FONT_WEIGHTS.bold, color: COLORS.light.textPrimary, fontVariant: ['tabular-nums'] },
  timerTextWarning: { color: COLORS.light.accentWarm },
  timerTextComplete: { color: COLORS.light.accentSecondary },
  completeText: { fontSize: FONT_SIZES.default.body, color: COLORS.light.accentSecondary, fontWeight: FONT_WEIGHTS.medium, marginTop: SPACING.xs },

  // Controls
  controls: { flexDirection: 'row', gap: SPACING.lg, marginBottom: SPACING.xxl },
  controlButton: { paddingVertical: SPACING.lg, paddingHorizontal: SPACING.xxl, borderRadius: BORDER_RADIUS.lg, minHeight: 56, justifyContent: 'center', alignItems: 'center' },
  resetButton: { backgroundColor: COLORS.light.bgSecondary },
  resetText: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.medium, color: COLORS.light.textSecondary },
  mainButton: { backgroundColor: COLORS.light.accentPrimary, minWidth: 140 },
  pauseButton: { backgroundColor: COLORS.light.accentWarm },
  mainButtonText: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: '#FFFFFF' },

  // Presets
  presetsLabel: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, marginBottom: SPACING.md, alignSelf: 'flex-start' },
  presets: { flexDirection: 'row', gap: SPACING.sm, flexWrap: 'wrap', justifyContent: 'center' },
  presetButton: { paddingVertical: SPACING.md, paddingHorizontal: SPACING.lg, borderRadius: BORDER_RADIUS.md, backgroundColor: COLORS.light.bgSecondary, minHeight: 44, minWidth: 52, justifyContent: 'center', alignItems: 'center' },
  presetActive: { backgroundColor: COLORS.light.accentPrimary + '20', borderWidth: 1, borderColor: COLORS.light.accentPrimary },
  presetText: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.medium, color: COLORS.light.textSecondary },
  presetTextActive: { color: COLORS.light.accentPrimary },
  customPresetButton: { backgroundColor: COLORS.light.accentPrimary + '10', borderWidth: 1, borderColor: COLORS.light.accentPrimary + '40' },
  customPresetText: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.medium, color: COLORS.light.accentPrimary },

  // Custom input modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: SPACING.xl },
  customCard: { backgroundColor: COLORS.light.bgPrimary, borderRadius: BORDER_RADIUS.xl, padding: SPACING.xxl, width: '100%', maxWidth: 320, alignItems: 'center' },
  customTitle: { fontSize: FONT_SIZES.default.h2, fontWeight: FONT_WEIGHTS.bold, color: COLORS.light.textPrimary, marginBottom: SPACING.xs },
  customSubtitle: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textSecondary, marginBottom: SPACING.lg },
  customInput: { backgroundColor: COLORS.light.bgSecondary, borderRadius: BORDER_RADIUS.md, paddingVertical: SPACING.md, paddingHorizontal: SPACING.lg, fontSize: FONT_SIZES.default.h2, fontWeight: FONT_WEIGHTS.bold, color: COLORS.light.textPrimary, textAlign: 'center', width: 120, marginBottom: SPACING.lg },
  customActions: { flexDirection: 'row', gap: SPACING.md, width: '100%' },
  customCancel: { flex: 1, paddingVertical: SPACING.md, borderRadius: BORDER_RADIUS.md, backgroundColor: COLORS.light.bgSecondary, alignItems: 'center', minHeight: 48, justifyContent: 'center' },
  customCancelText: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textSecondary },
  customStart: { flex: 1, paddingVertical: SPACING.md, borderRadius: BORDER_RADIUS.md, backgroundColor: COLORS.light.accentPrimary, alignItems: 'center', minHeight: 48, justifyContent: 'center' },
  customStartText: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.semibold, color: '#FFFFFF' },

  // Empty state
  emptyState: { alignItems: 'center', paddingVertical: SPACING.xxl * 2 },
  emptyEmoji: { fontSize: 48, marginBottom: SPACING.lg },
  emptyText: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary, marginBottom: SPACING.sm },
  emptySubtext: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textSecondary, textAlign: 'center' },
});
