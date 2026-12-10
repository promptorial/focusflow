import { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  Modal,
  Linking,
} from 'react-native';
import * as Localization from 'expo-localization';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS, EMOTION_CONFIG } from '../../src/constants/theme';
import { EmotionType, CORE_EMOTIONS, EXTENDED_EMOTIONS } from '../../src/types';
import { useAccessibility } from '../../src/context/AccessibilityContext';
import { useResponsive } from '../../src/hooks/useResponsive';
import { useEmotionStore } from '../../src/stores/useEmotionStore';
import { getCrisisResourcesForLocale } from '../../src/data/crisis-resources';

function EmotionGrid({
  onSelect,
  selectedEmotion,
  showExtended,
}: {
  onSelect: (emotion: EmotionType) => void;
  selectedEmotion: EmotionType | null;
  showExtended: boolean;
}) {
  const emotions = showExtended ? EXTENDED_EMOTIONS : CORE_EMOTIONS;
  return (
    <View style={styles.emotionGrid}>
      {emotions.map((emotion) => {
        const config = EMOTION_CONFIG[emotion];
        if (!config) return null;
        const isSelected = selectedEmotion === emotion;
        return (
          <TouchableOpacity
            key={emotion}
            style={[
              styles.emotionButton,
              isSelected && { backgroundColor: config.color + '30', borderColor: config.color },
            ]}
            onPress={() => onSelect(emotion)}
            accessibilityLabel={`${config.label} emotion`}
            accessibilityState={{ selected: isSelected }}
          >
            <Text style={styles.emotionEmoji}>{config.emoji}</Text>
            <Text style={[styles.emotionLabel, isSelected && { color: COLORS.light.textPrimary }]}>
              {config.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function RsdSosModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const [step, setStep] = useState(0);
  const [isTraumaPath, setIsTraumaPath] = useState(false);
  const [whatHappened, setWhatHappened] = useState('');
  const [truthAboutSelf, setTruthAboutSelf] = useState('');

  interface RsdStep {
    text: string;
    hasInput?: boolean;
    hasTraumaChoice?: boolean;
    hasButtons?: boolean;
    isFinal?: boolean;
    placeholder?: string;
    value?: string;
    onChange?: (text: string) => void;
  }

  // Standard RSD path
  const standardSteps: RsdStep[] = [
    {
      text: 'This feeling is real.\nThe interpretation may not be.',
      hasInput: false,
    },
    {
      text: 'Is this connected to a past trauma?',
      hasTraumaChoice: true,
    },
    {
      text: 'Name what happened.',
      hasInput: true,
      placeholder: 'What triggered this feeling?',
      value: whatHappened,
      onChange: setWhatHappened,
    },
    {
      text: 'Will this matter in a week?',
      hasButtons: true,
    },
    {
      text: 'One thing you know is true about yourself:',
      hasInput: true,
      placeholder: 'I am...',
      value: truthAboutSelf,
      onChange: setTruthAboutSelf,
    },
    {
      text: 'Take a breath.\nYou’re okay.',
      hasInput: false,
      isFinal: true,
    },
  ];

  // Trauma-aware grounding path (skips cognitive reappraisal)
  const traumaSteps: RsdStep[] = [
    {
      text: 'This feeling is real.\nThe interpretation may not be.',
      hasInput: false,
    },
    {
      text: 'Is this connected to a past trauma?',
      hasTraumaChoice: true,
    },
    {
      text: 'Let’s ground.\nName 5 things you can see.',
      hasInput: false,
    },
    {
      text: 'Name 4 things you can touch.',
      hasInput: false,
    },
    {
      text: 'Name 3 things you can hear.',
      hasInput: false,
    },
    {
      text: 'Take a slow breath.\nYou’re safe right now.',
      hasInput: false,
    },
    {
      text: 'If this keeps coming up, talking to a therapist who understands trauma can help.',
      hasInput: false,
      isFinal: true,
    },
  ];

  const steps = isTraumaPath ? traumaSteps : standardSteps;
  const currentStep = steps[step] as Record<string, any>;

  const handleClose = () => {
    setStep(0);
    setIsTraumaPath(false);
    setWhatHappened('');
    setTruthAboutSelf('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.rsdContent}>
          <TouchableOpacity style={styles.rsdClose} onPress={handleClose}>
            <Text style={styles.rsdCloseText}>{'✕'}</Text>
          </TouchableOpacity>

          <View style={styles.rsdStepContainer}>
            <Text style={styles.rsdText}>{currentStep.text}</Text>

            {currentStep.hasTraumaChoice && (
              <View style={styles.rsdButtonRow}>
                <TouchableOpacity
                  style={styles.rsdOptionButton}
                  onPress={() => { setIsTraumaPath(true); setStep(step + 1); }}
                >
                  <Text style={styles.rsdOptionText}>Yes, it might be</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.rsdOptionButton}
                  onPress={() => { setIsTraumaPath(false); setStep(step + 1); }}
                >
                  <Text style={styles.rsdOptionText}>No, just a rough moment</Text>
                </TouchableOpacity>
              </View>
            )}

            {currentStep.hasInput && (
              <TextInput
                style={styles.rsdInput}
                placeholder={currentStep.placeholder}
                placeholderTextColor={COLORS.light.textMuted}
                value={currentStep.value}
                onChangeText={currentStep.onChange}
                multiline
                accessibilityLabel={currentStep.placeholder}
              />
            )}

            {currentStep.hasButtons && (
              <View style={styles.rsdButtonRow}>
                <TouchableOpacity
                  style={styles.rsdOptionButton}
                  onPress={() => setStep(step + 1)}
                >
                  <Text style={styles.rsdOptionText}>Probably not</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.rsdOptionButton}
                  onPress={() => setStep(step + 1)}
                >
                  <Text style={styles.rsdOptionText}>Maybe</Text>
                </TouchableOpacity>
              </View>
            )}

            {!currentStep.hasButtons && !currentStep.hasTraumaChoice && (
              <TouchableOpacity
                style={styles.rsdContinueButton}
                onPress={() => {
                  if (currentStep.isFinal) {
                    handleClose();
                  } else {
                    setStep(step + 1);
                  }
                }}
              >
                <Text style={styles.rsdContinueText}>
                  {currentStep.isFinal ? 'Close' : 'Continue'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Step indicator */}
          <View style={styles.rsdDots}>
            {steps.map((_, i) => (
              <View
                key={i}
                style={[styles.rsdDot, i === step && styles.rsdDotActive, i < step && styles.rsdDotDone]}
              />
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default function CheckInScreen() {
  const { colors, fontSizes } = useAccessibility();
  const { isTablet, contentWidth } = useResponsive();
  const [selectedEmotion, setSelectedEmotion] = useState<EmotionType | null>(null);
  const [triggerText, setTriggerText] = useState('');
  const [showTrigger, setShowTrigger] = useState(false);
  const [showRsdSos, setShowRsdSos] = useState(false);
  const [showExtendedEmotions, setShowExtendedEmotions] = useState(false);

  const storeLogs = useEmotionStore((s) => s.todayLogs);
  const loadTodayLogs = useEmotionStore((s) => s.loadTodayLogs);
  const logEmotion = useEmotionStore((s) => s.logEmotion);

  useEffect(() => {
    loadTodayLogs();
  }, []);

  // Get locale-appropriate crisis resources
  const crisisResources = useMemo(() => {
    try {
      const locale = Localization.getLocales()[0]?.regionCode ?? 'US';
      return getCrisisResourcesForLocale(locale);
    } catch {
      return getCrisisResourcesForLocale('US');
    }
  }, []);

  // Map store logs to display format
  const todayLogs = storeLogs.map((l) => ({
    emotion: l.emotion,
    time: l.loggedAt
      ? new Date(l.loggedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : '',
  }));

  // FIX: Don't log on selection — only set local state
  const handleEmotionSelect = (emotion: EmotionType) => {
    setSelectedEmotion(emotion);
    setShowTrigger(true);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bgPrimary }, isTablet && { alignItems: 'center' as const }]}>
      <ScrollView
        style={isTablet ? { width: contentWidth, maxWidth: 600 } : undefined}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: colors.textPrimary, fontSize: fontSizes.h2 }]}>Check-In</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>How are you feeling right now?</Text>

        <EmotionGrid
          onSelect={handleEmotionSelect}
          selectedEmotion={selectedEmotion}
          showExtended={showExtendedEmotions}
        />

        {/* Toggle for more/fewer emotions */}
        <TouchableOpacity
          style={styles.showMoreButton}
          onPress={() => setShowExtendedEmotions(!showExtendedEmotions)}
          accessibilityLabel={showExtendedEmotions ? 'Show fewer emotions' : 'Show more emotions'}
        >
          <Text style={styles.showMoreText}>
            {showExtendedEmotions ? 'Show fewer' : 'Show more emotions'}
          </Text>
        </TouchableOpacity>

        {/* RSD SOS button - always visible */}
        <TouchableOpacity
          style={styles.sosButton}
          onPress={() => setShowRsdSos(true)}
          accessibilityLabel="Rough moment? Get support"
        >
          <Text style={styles.sosEmoji}>{'💜'}</Text>
          <View>
            <Text style={styles.sosTitle}>Rough moment?</Text>
            <Text style={styles.sosSubtitle}>Tap for support. Always free.</Text>
          </View>
        </TouchableOpacity>

        {/* Trigger logging — this is where the SINGLE log happens */}
        {showTrigger && selectedEmotion && (
          <View style={styles.triggerCard}>
            <Text style={styles.triggerLabel}>
              Want to note what triggered this? (Optional)
            </Text>
            <TextInput
              style={styles.triggerInput}
              placeholder="What happened?"
              placeholderTextColor={COLORS.light.textMuted}
              value={triggerText}
              onChangeText={setTriggerText}
              multiline
              accessibilityLabel="Trigger note"
            />
            <View style={styles.triggerActions}>
              <TouchableOpacity
                style={styles.triggerSkip}
                onPress={() => {
                  // Log emotion WITHOUT trigger
                  logEmotion(selectedEmotion, 'manual');
                  setShowTrigger(false);
                  setSelectedEmotion(null);
                  setTriggerText('');
                }}
              >
                <Text style={styles.triggerSkipText}>Skip</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.triggerSave}
                onPress={() => {
                  // Log emotion WITH trigger (single log, not duplicate)
                  logEmotion(selectedEmotion, 'manual', triggerText.trim() || undefined);
                  setShowTrigger(false);
                  setSelectedEmotion(null);
                  setTriggerText('');
                }}
              >
                <Text style={styles.triggerSaveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Today's check-ins */}
        {todayLogs.length > 0 && (
          <View style={styles.historySection}>
            <Text style={styles.historyTitle}>Today</Text>
            {todayLogs.map((log, index) => {
              const config = EMOTION_CONFIG[log.emotion];
              if (!config) return null;
              return (
                <View key={index} style={styles.historyItem}>
                  <Text style={styles.historyEmoji}>{config.emoji}</Text>
                  <Text style={styles.historyLabel}>{config.label}</Text>
                  <Text style={styles.historyTime}>{log.time}</Text>
                </View>
              );
            })}
          </View>
        )}

        {/* Crisis resources - locale-aware, always visible, always free */}
        <View style={styles.crisisCard}>
          <Text style={styles.crisisTitle}>Need to talk to someone?</Text>
          {crisisResources.map((resource, index) => (
            <View key={index} style={styles.crisisRow}>
              <TouchableOpacity
                onPress={() => Linking.openURL(`tel:${resource.phoneNumber.replace(/\s/g, '')}`)}
                accessibilityLabel={`Call ${resource.phoneName}`}
              >
                <Text style={styles.crisisLink}>
                  {resource.phoneName}: {resource.phoneNumber}
                </Text>
              </TouchableOpacity>
              {resource.textName && resource.textNumber && (
                <Text style={styles.crisisText}>
                  {resource.textName}: Text {resource.textNumber}
                </Text>
              )}
              {resource.note && (
                <Text style={styles.crisisNote}>{resource.note}</Text>
              )}
            </View>
          ))}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      <RsdSosModal visible={showRsdSos} onClose={() => setShowRsdSos(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.light.bgPrimary },
  scrollContent: { paddingHorizontal: SPACING.lg },
  title: { fontSize: FONT_SIZES.default.h1, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary, marginBottom: SPACING.xs, marginTop: SPACING.lg },
  subtitle: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textSecondary, marginBottom: SPACING.xl },
  emotionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md, marginBottom: SPACING.xl },
  emotionButton: { width: '47%', paddingVertical: SPACING.lg, paddingHorizontal: SPACING.md, borderRadius: BORDER_RADIUS.lg, backgroundColor: COLORS.light.cardBg, alignItems: 'center', borderWidth: 2, borderColor: 'transparent', minHeight: 80, justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  emotionEmoji: { fontSize: 28, marginBottom: SPACING.xs },
  emotionLabel: { fontSize: FONT_SIZES.default.bodySmall, fontWeight: FONT_WEIGHTS.medium, color: COLORS.light.textSecondary },
  sosButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.light.emotionalCalm + '30', borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, marginBottom: SPACING.xl, gap: SPACING.md },
  sosEmoji: { fontSize: 28 },
  sosTitle: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary },
  sosSubtitle: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary },
  triggerCard: { backgroundColor: COLORS.light.cardBg, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, marginBottom: SPACING.xl },
  triggerLabel: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, marginBottom: SPACING.md },
  triggerInput: { borderWidth: 1, borderColor: COLORS.light.border, borderRadius: BORDER_RADIUS.md, padding: SPACING.md, fontSize: FONT_SIZES.default.body, color: COLORS.light.textPrimary, minHeight: 80, textAlignVertical: 'top', marginBottom: SPACING.md },
  triggerSave: { alignSelf: 'flex-end', backgroundColor: COLORS.light.accentPrimary, borderRadius: BORDER_RADIUS.md, paddingVertical: SPACING.sm, paddingHorizontal: SPACING.xl },
  triggerSaveText: { color: '#FFFFFF', fontWeight: FONT_WEIGHTS.semibold },
  historySection: { marginBottom: SPACING.xl },
  historyTitle: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary, marginBottom: SPACING.md },
  historyItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.sm, gap: SPACING.md },
  historyEmoji: { fontSize: 20 },
  historyLabel: { flex: 1, fontSize: FONT_SIZES.default.body, color: COLORS.light.textPrimary },
  historyTime: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textMuted },
  showMoreButton: { alignSelf: 'center', paddingVertical: SPACING.sm, paddingHorizontal: SPACING.lg, marginBottom: SPACING.lg },
  showMoreText: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.accentPrimary, fontWeight: FONT_WEIGHTS.medium },
  triggerActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: SPACING.md },
  triggerSkip: { paddingVertical: SPACING.sm, paddingHorizontal: SPACING.lg },
  triggerSkipText: { color: COLORS.light.textMuted, fontWeight: FONT_WEIGHTS.medium },
  crisisCard: { backgroundColor: COLORS.light.bgSecondary, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg },
  crisisTitle: { fontSize: FONT_SIZES.default.bodySmall, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textSecondary, marginBottom: SPACING.sm },
  crisisRow: { marginBottom: SPACING.sm },
  crisisLink: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.accentPrimary, lineHeight: 20 },
  crisisText: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, lineHeight: 20 },
  crisisNote: { fontSize: FONT_SIZES.default.caption, color: COLORS.light.textMuted, fontStyle: 'italic' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: SPACING.lg },
  rsdContent: { backgroundColor: COLORS.light.bgPrimary, borderRadius: BORDER_RADIUS.xl, padding: SPACING.xl, minHeight: 300 },
  rsdClose: { alignSelf: 'flex-end' },
  rsdCloseText: { fontSize: 24, color: COLORS.light.textMuted },
  rsdStepContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: SPACING.xxl },
  rsdText: { fontSize: FONT_SIZES.default.h2, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary, textAlign: 'center', marginBottom: SPACING.xl, lineHeight: 32 },
  rsdInput: { width: '100%', borderWidth: 1, borderColor: COLORS.light.border, borderRadius: BORDER_RADIUS.md, padding: SPACING.lg, fontSize: FONT_SIZES.default.body, color: COLORS.light.textPrimary, minHeight: 80, textAlignVertical: 'top', marginBottom: SPACING.lg },
  rsdButtonRow: { flexDirection: 'row', gap: SPACING.md },
  rsdOptionButton: { flex: 1, paddingVertical: SPACING.lg, borderRadius: BORDER_RADIUS.md, backgroundColor: COLORS.light.bgSecondary, alignItems: 'center', minHeight: 48 },
  rsdOptionText: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.medium, color: COLORS.light.textPrimary },
  rsdContinueButton: { backgroundColor: COLORS.light.accentPrimary, borderRadius: BORDER_RADIUS.md, paddingVertical: SPACING.lg, paddingHorizontal: SPACING.xxl, minHeight: 48 },
  rsdContinueText: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.semibold, color: '#FFFFFF' },
  rsdDots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: SPACING.lg },
  rsdDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.light.border },
  rsdDotActive: { backgroundColor: COLORS.light.accentPrimary, width: 20 },
  rsdDotDone: { backgroundColor: COLORS.light.accentSecondary },
});
