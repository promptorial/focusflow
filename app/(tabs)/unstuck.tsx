import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  Animated,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../src/constants/theme';
import { InitiationMethod, Task, TaskCategory, TaskPriority } from '../../src/types';
import { useTaskStore } from '../../src/stores/useTaskStore';

const CATEGORIES: { id: TaskCategory; label: string; emoji: string }[] = [
  { id: 'work', label: 'Work', emoji: '💼' },
  { id: 'personal', label: 'Personal', emoji: '🏠' },
  { id: 'errand', label: 'Errand', emoji: '🛒' },
  { id: 'idea', label: 'Idea', emoji: '💡' },
  { id: 'later', label: 'Later', emoji: '⏰' },
];
import { useAccessibility } from '../../src/context/AccessibilityContext';
import { useResponsive } from '../../src/hooks/useResponsive';

const METHODS: { id: InitiationMethod; emoji: string; title: string; description: string }[] = [
  { id: 'dice_roll', emoji: '🎲', title: 'Dice Roll', description: 'Let chance pick for you' },
  { id: 'random_pick', emoji: '🎯', title: 'Random Pick', description: 'One task. Accept or re-roll.' },
  { id: 'five_minute_lie', emoji: '⏱', title: '5-Min Lie', description: '"Just 5 minutes" — then decide' },
  { id: 'short_list', emoji: '📋', title: 'Short List', description: 'Pick from only 3 tasks' },
  { id: 'break_it_down', emoji: '🧩', title: 'Break It Down', description: "What's the first tiny step?" },
];

export default function UnstuckScreen() {
  const { colors, fontSizes } = useAccessibility();
  const { isTablet, contentWidth } = useResponsive();
  const [brainDumpText, setBrainDumpText] = useState('');
  const [dumpCategory, setDumpCategory] = useState<TaskCategory | null>(null);
  const [showCaptured, setShowCaptured] = useState(false);
  const [activeMethod, setActiveMethod] = useState<InitiationMethod | null>(null);
  const [pickedTask, setPickedTask] = useState<Task | null>(null);
  const [fiveMinActive, setFiveMinActive] = useState(false);
  const [fiveMinSeconds, setFiveMinSeconds] = useState(300);
  const [breakdownText, setBreakdownText] = useState('');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const tasks = useTaskStore((s) => s.tasks);
  const loadTasks = useTaskStore((s) => s.loadTasks);
  const addTask = useTaskStore((s) => s.addTask);
  const completeTask = useTaskStore((s) => s.completeTask);
  const getRandomTask = useTaskStore((s) => s.getRandomTask);

  useEffect(() => {
    loadTasks();
  }, []);

  // 5-min timer
  useEffect(() => {
    if (fiveMinActive && fiveMinSeconds > 0) {
      intervalRef.current = setInterval(() => {
        setFiveMinSeconds((prev) => {
          if (prev <= 1) {
            setFiveMinActive(false);
            if (intervalRef.current) clearInterval(intervalRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [fiveMinActive]);

  const handleBrainDump = () => {
    if (!brainDumpText.trim()) return;
    addTask(brainDumpText.trim(), { category: dumpCategory ?? undefined });
    setBrainDumpText('');
    setDumpCategory(null);
    setShowCaptured(true);
    setTimeout(() => setShowCaptured(false), 1200);
  };

  const pickRandomTask = () => {
    return getRandomTask();
  };

  const handleMethodSelect = (method: InitiationMethod) => {
    setActiveMethod(method);
    setPickedTask(null);
    setFiveMinActive(false);
    setFiveMinSeconds(300);
    setBreakdownText('');

    if (method === 'dice_roll' || method === 'random_pick') {
      // Shake animation then pick
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start(() => {
        setPickedTask(pickRandomTask());
      });
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const renderMethodContent = () => {
    if (!activeMethod) return null;

    switch (activeMethod) {
      case 'dice_roll':
      case 'random_pick':
        return (
          <Animated.View style={[styles.resultCard, { transform: [{ translateX: shakeAnim }] }]}>
            {pickedTask ? (
              <>
                <Text style={styles.resultLabel}>
                  {activeMethod === 'dice_roll' ? '🎲 The dice say:' : '🎯 Your task:'}
                </Text>
                <Text style={styles.resultTask}>{pickedTask.title}</Text>
                <View style={styles.resultActions}>
                  <TouchableOpacity
                    style={styles.acceptButton}
                    onPress={() => {
                      setActiveMethod(null);
                      setPickedTask(null);
                    }}
                    accessibilityLabel="Accept this task"
                  >
                    <Text style={styles.acceptText}>Let's go</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.rerollButton}
                    onPress={() => handleMethodSelect(activeMethod)}
                    accessibilityLabel="Pick another task"
                  >
                    <Text style={styles.rerollText}>Re-roll</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <Text style={styles.noTasksText}>
                Add some tasks to your brain dump first, then come back and roll.
              </Text>
            )}
          </Animated.View>
        );

      case 'five_minute_lie':
        return (
          <View style={styles.resultCard}>
            <Text style={styles.resultLabel}>⏱ Just 5 minutes. That's it.</Text>
            {!fiveMinActive && fiveMinSeconds === 300 ? (
              <TouchableOpacity
                style={styles.acceptButton}
                onPress={() => setFiveMinActive(true)}
                accessibilityLabel="Start 5-minute timer"
              >
                <Text style={styles.acceptText}>Start</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.fiveMinTimer}>
                <Text style={styles.fiveMinTime}>{formatTime(fiveMinSeconds)}</Text>
                {fiveMinSeconds === 0 ? (
                  <View>
                    <Text style={styles.fiveMinDone}>5 minutes done!</Text>
                    <View style={styles.resultActions}>
                      <TouchableOpacity
                        style={styles.acceptButton}
                        onPress={() => {
                          setFiveMinActive(false);
                          setFiveMinSeconds(300);
                        }}
                      >
                        <Text style={styles.acceptText}>Keep going</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.rerollButton}
                        onPress={() => {
                          setActiveMethod(null);
                          setFiveMinActive(false);
                          setFiveMinSeconds(300);
                        }}
                      >
                        <Text style={styles.rerollText}>Stop here</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <Text style={styles.fiveMinEncourage}>You started. That was the hard part.</Text>
                )}
              </View>
            )}
          </View>
        );

      case 'short_list':
        const shortList = tasks
          .filter((t) => t.status === 'pending')
          .slice(0, 3);
        return (
          <View style={styles.resultCard}>
            <Text style={styles.resultLabel}>📋 Just these three. Pick one.</Text>
            {shortList.length > 0 ? (
              shortList.map((task) => (
                <TouchableOpacity
                  key={task.id}
                  style={styles.shortListItem}
                  onPress={() => {
                    setActiveMethod(null);
                  }}
                  accessibilityLabel={`Start ${task.title}`}
                >
                  <Text style={styles.shortListText}>{task.title}</Text>
                </TouchableOpacity>
              ))
            ) : (
              <Text style={styles.noTasksText}>
                Add some tasks to your brain dump first.
              </Text>
            )}
          </View>
        );

      case 'break_it_down':
        return (
          <View style={styles.resultCard}>
            <Text style={styles.resultLabel}>🧩 What's the very first tiny step?</Text>
            <Text style={styles.breakdownHint}>
              Not the whole task. Just the smallest possible action to begin.
            </Text>
            <TextInput
              style={styles.breakdownInput}
              placeholder="e.g., 'Open the document'"
              placeholderTextColor={COLORS.light.textMuted}
              value={breakdownText}
              onChangeText={setBreakdownText}
              accessibilityLabel="First tiny step"
            />
            {breakdownText.trim() && (
              <TouchableOpacity
                style={styles.acceptButton}
                onPress={() => setActiveMethod(null)}
                accessibilityLabel="Start this step"
              >
                <Text style={styles.acceptText}>Do just that</Text>
              </TouchableOpacity>
            )}
          </View>
        );
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bgPrimary }, isTablet && { alignItems: 'center' as const }]}>
      <ScrollView
        style={isTablet ? { width: contentWidth, maxWidth: 600 } : undefined}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: colors.textPrimary, fontSize: fontSizes.h2 }]}>Unstuck</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Stuck? Pick a method. Any method.</Text>

        {/* Initiation Methods */}
        {!activeMethod ? (
          <View style={styles.methodsGrid}>
            {METHODS.map((method) => (
              <TouchableOpacity
                key={method.id}
                style={styles.methodCard}
                onPress={() => handleMethodSelect(method.id)}
                accessibilityLabel={`${method.title}: ${method.description}`}
              >
                <Text style={styles.methodEmoji}>{method.emoji}</Text>
                <Text style={styles.methodTitle}>{method.title}</Text>
                <Text style={styles.methodDesc}>{method.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => {
                setActiveMethod(null);
                setFiveMinActive(false);
                if (intervalRef.current) clearInterval(intervalRef.current);
              }}
            >
              <Text style={styles.backText}>← Back to methods</Text>
            </TouchableOpacity>
            {renderMethodContent()}
          </View>
        )}

        {/* Brain Dump */}
        <View style={styles.brainDumpSection}>
          <Text style={styles.sectionTitle}>Brain Dump</Text>
          <Text style={styles.sectionSubtitle}>
            Quick thought before it vanishes...
          </Text>

          {showCaptured && (
            <View style={styles.capturedBanner}>
              <Text style={styles.capturedText}>Captured {'✓'}</Text>
            </View>
          )}

          <View style={styles.brainDumpInput}>
            <TextInput
              style={styles.dumpInput}
              placeholder="Capture it here"
              placeholderTextColor={COLORS.light.textMuted}
              value={brainDumpText}
              onChangeText={setBrainDumpText}
              onSubmitEditing={handleBrainDump}
              returnKeyType="done"
              accessibilityLabel="Brain dump input"
            />
            <TouchableOpacity
              style={[styles.dumpButton, !brainDumpText.trim() && styles.dumpButtonDisabled]}
              onPress={handleBrainDump}
              disabled={!brainDumpText.trim()}
              accessibilityLabel="Save thought"
            >
              <Text style={styles.dumpButtonText}>+</Text>
            </TouchableOpacity>
          </View>

          {/* Category quick-pick */}
          <View style={styles.categoryRow}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.categoryTag, dumpCategory === cat.id && styles.categoryTagActive]}
                onPress={() => setDumpCategory(dumpCategory === cat.id ? null : cat.id)}
                accessibilityLabel={`Category: ${cat.label}`}
              >
                <Text style={[styles.categoryTagText, dumpCategory === cat.id && styles.categoryTagTextActive]}>
                  {cat.emoji} {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Recent items with categories */}
          {tasks.slice(0, 5).map((task) => (
            <View key={task.id} style={styles.taskItem}>
              {task.category && (
                <Text style={styles.taskCategory}>
                  {CATEGORIES.find(c => c.id === task.category)?.emoji ?? ''}
                </Text>
              )}
              <Text style={styles.taskText}>{task.title}</Text>
              <TouchableOpacity
                onPress={() => completeTask(task.id)}
                accessibilityLabel={`Complete ${task.title}`}
              >
                <Text style={styles.taskCheck}>
                  {task.status === 'completed' ? '✓' : '○'}
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.light.bgPrimary },
  scrollContent: { paddingHorizontal: SPACING.lg },
  title: { fontSize: FONT_SIZES.default.h1, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary, marginBottom: SPACING.xs, marginTop: SPACING.lg },
  subtitle: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textSecondary, marginBottom: SPACING.xl },
  methodsGrid: { gap: SPACING.md, marginBottom: SPACING.xxl },
  methodCard: { backgroundColor: COLORS.light.cardBg, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, flexDirection: 'row', alignItems: 'center', gap: SPACING.md, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1, minHeight: 72 },
  methodEmoji: { fontSize: 28, width: 40, textAlign: 'center' },
  methodTitle: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary },
  methodDesc: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, position: 'absolute', right: SPACING.lg },
  backButton: { marginBottom: SPACING.lg },
  backText: { fontSize: FONT_SIZES.default.body, color: COLORS.light.accentPrimary },
  resultCard: { backgroundColor: COLORS.light.cardBg, borderRadius: BORDER_RADIUS.lg, padding: SPACING.xl, alignItems: 'center', marginBottom: SPACING.xl },
  resultLabel: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary, marginBottom: SPACING.lg, textAlign: 'center' },
  resultTask: { fontSize: FONT_SIZES.default.h2, fontWeight: FONT_WEIGHTS.bold, color: COLORS.light.accentPrimary, textAlign: 'center', marginBottom: SPACING.xl },
  resultActions: { flexDirection: 'row', gap: SPACING.md },
  acceptButton: { backgroundColor: COLORS.light.accentPrimary, borderRadius: BORDER_RADIUS.md, paddingVertical: SPACING.md, paddingHorizontal: SPACING.xxl, minHeight: 48, justifyContent: 'center' },
  acceptText: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.semibold, color: '#FFFFFF' },
  rerollButton: { backgroundColor: COLORS.light.bgSecondary, borderRadius: BORDER_RADIUS.md, paddingVertical: SPACING.md, paddingHorizontal: SPACING.xl, minHeight: 48, justifyContent: 'center' },
  rerollText: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.medium, color: COLORS.light.textSecondary },
  noTasksText: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textSecondary, textAlign: 'center' },
  fiveMinTimer: { alignItems: 'center' },
  fiveMinTime: { fontSize: FONT_SIZES.default.timer, fontWeight: FONT_WEIGHTS.bold, color: COLORS.light.accentPrimary, fontVariant: ['tabular-nums'] },
  fiveMinDone: { fontSize: FONT_SIZES.default.body, color: COLORS.light.accentSecondary, fontWeight: FONT_WEIGHTS.semibold, marginVertical: SPACING.lg },
  fiveMinEncourage: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, marginTop: SPACING.md },
  shortListItem: { width: '100%', backgroundColor: COLORS.light.bgSecondary, borderRadius: BORDER_RADIUS.md, padding: SPACING.lg, marginBottom: SPACING.sm, minHeight: 48 },
  shortListText: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textPrimary },
  breakdownHint: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, textAlign: 'center', marginBottom: SPACING.lg },
  breakdownInput: { width: '100%', borderWidth: 1, borderColor: COLORS.light.border, borderRadius: BORDER_RADIUS.md, padding: SPACING.lg, fontSize: FONT_SIZES.default.body, color: COLORS.light.textPrimary, marginBottom: SPACING.lg },
  brainDumpSection: { marginTop: SPACING.lg },
  sectionTitle: { fontSize: FONT_SIZES.default.h2, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary, marginBottom: SPACING.xs },
  sectionSubtitle: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, marginBottom: SPACING.md },
  brainDumpInput: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg },
  dumpInput: { flex: 1, borderWidth: 1, borderColor: COLORS.light.border, borderRadius: BORDER_RADIUS.md, padding: SPACING.md, fontSize: FONT_SIZES.default.body, color: COLORS.light.textPrimary, minHeight: 48 },
  dumpButton: { backgroundColor: COLORS.light.accentPrimary, borderRadius: BORDER_RADIUS.md, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  dumpButtonDisabled: { backgroundColor: COLORS.light.bgSecondary },
  dumpButtonText: { fontSize: 24, color: '#FFFFFF', fontWeight: FONT_WEIGHTS.bold },
  taskItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.light.border },
  taskText: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textPrimary, flex: 1 },
  taskCheck: { fontSize: 20, color: COLORS.light.accentPrimary, padding: SPACING.sm },
  taskCategory: { fontSize: 14, marginRight: SPACING.sm },
  capturedBanner: {
    backgroundColor: COLORS.light.accentSecondary + '20',
    borderRadius: BORDER_RADIUS.sm,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    alignSelf: 'flex-start',
    marginBottom: SPACING.sm,
  },
  capturedText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHTS.semibold,
    color: '#2D8A4E',
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  categoryTag: {
    paddingVertical: 4,
    paddingHorizontal: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.light.bgSecondary,
  },
  categoryTagActive: {
    backgroundColor: COLORS.light.accentPrimary + '20',
    borderWidth: 1,
    borderColor: COLORS.light.accentPrimary,
  },
  categoryTagText: {
    fontSize: FONT_SIZES.default.caption,
    color: COLORS.light.textSecondary,
  },
  categoryTagTextActive: {
    color: COLORS.light.accentPrimary,
    fontWeight: FONT_WEIGHTS.semibold,
  },
});
