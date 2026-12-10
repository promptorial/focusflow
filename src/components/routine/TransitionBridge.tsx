import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Modal,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';

interface TransitionBridgeProps {
  visible: boolean;
  completedStep: string;
  nextStep: string;
  nextStepMinutes: number;
  onReady: () => void;
  onSkip: () => void;
}

const TRANSITION_DURATION = 60; // 60 seconds total

export default function TransitionBridge({
  visible,
  completedStep,
  nextStep,
  nextStepMinutes,
  onReady,
  onSkip,
}: TransitionBridgeProps) {
  const [phase, setPhase] = useState(0); // 0-3 for 4 phases of 15 seconds each
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const phases = [
    {
      text: `Nice. You just finished ${completedStep}.`,
      subtext: 'Take a breath.',
      emoji: '✓',
    },
    {
      text: `Next up: ${nextStep}`,
      subtext: `About ${nextStepMinutes} minutes.`,
      emoji: '→',
    },
    {
      text: 'Transition moment.',
      subtext: 'Let the last task go. Shift your focus.',
      emoji: '🔄',
    },
    {
      text: "Ready? Let's go.",
      subtext: '',
      emoji: '🚀',
    },
  ];

  useEffect(() => {
    if (visible) {
      setPhase(0);
      setSecondsElapsed(0);

      // Fade in
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();

      // Auto-advance phases every 15 seconds
      intervalRef.current = setInterval(() => {
        setSecondsElapsed((prev) => {
          const newElapsed = prev + 1;
          const newPhase = Math.min(Math.floor(newElapsed / 15), 3);
          if (newPhase !== Math.min(Math.floor(prev / 15), 3)) {
            setPhase(newPhase);
          }
          return newElapsed;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [visible]);

  useEffect(() => {
    // Fade animation on phase change
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, [phase]);

  const currentPhase = phases[phase];

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          <Text style={styles.emoji}>{currentPhase.emoji}</Text>
          <Text style={styles.mainText}>{currentPhase.text}</Text>
          {currentPhase.subtext ? (
            <Text style={styles.subText}>{currentPhase.subtext}</Text>
          ) : null}

          {/* Progress bar */}
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.min((secondsElapsed / TRANSITION_DURATION) * 100, 100)}%`,
                },
              ]}
            />
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.readyButton}
              onPress={onReady}
              accessibilityLabel="Ready, start next step"
            >
              <Text style={styles.readyText}>
                {phase >= 3 ? "Let's go" : 'Ready now'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.skipButtonContainer}
              onPress={onSkip}
              accessibilityLabel="Skip transition"
            >
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  content: {
    backgroundColor: COLORS.light.bgPrimary,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xxl,
    alignItems: 'center',
    width: '100%',
    maxWidth: 360,
  },
  emoji: {
    fontSize: 40,
    marginBottom: SPACING.xl,
  },
  mainText: {
    fontSize: FONT_SIZES.default.h2,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.md,
    lineHeight: 30,
  },
  subText: {
    fontSize: FONT_SIZES.default.body,
    color: COLORS.light.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  progressBar: {
    width: '100%',
    height: 4,
    backgroundColor: COLORS.light.bgSecondary,
    borderRadius: 2,
    marginBottom: SPACING.xl,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.light.accentPrimary,
    borderRadius: 2,
  },
  actions: {
    width: '100%',
    gap: SPACING.md,
  },
  readyButton: {
    backgroundColor: COLORS.light.accentPrimary,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    minHeight: 56,
    justifyContent: 'center',
  },
  readyText: {
    fontSize: FONT_SIZES.default.h3,
    fontWeight: FONT_WEIGHTS.semibold,
    color: '#FFFFFF',
  },
  skipButtonContainer: {
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  skipText: {
    fontSize: FONT_SIZES.default.bodySmall,
    color: COLORS.light.textMuted,
  },
});
