import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import Button from '../ui/Button';

interface RsdSosProps {
  onComplete: (data: { trigger?: string; mattersInAWeek?: boolean; truth?: string }) => void;
  onDismiss: () => void;
}

export default function RsdSos({ onComplete, onDismiss }: RsdSosProps) {
  const [step, setStep] = useState(0);
  const [trigger, setTrigger] = useState('');
  const [mattersInAWeek, setMattersInAWeek] = useState<boolean | null>(null);
  const [truth, setTruth] = useState('');

  const steps = [
    // Step 0: Validation
    {
      content: (
        <View style={styles.stepContent}>
          <Text style={styles.mainText}>
            This feeling is real.{'\n'}The interpretation may not be.
          </Text>
          <Text style={styles.subText}>
            Your brain reacted fast. Let's slow down together.
          </Text>
          <Button title="Continue" onPress={() => setStep(1)} variant="primary" fullWidth />
        </View>
      ),
    },
    // Step 1: Name it
    {
      content: (
        <View style={styles.stepContent}>
          <Text style={styles.promptText}>Name what happened.</Text>
          <Text style={styles.subText}>Just the facts, as simply as you can.</Text>
          <TextInput
            style={styles.textInput}
            placeholder="What triggered this feeling?"
            placeholderTextColor={COLORS.light.textMuted}
            value={trigger}
            onChangeText={setTrigger}
            multiline
            accessibilityLabel="Describe what triggered this feeling"
          />
          <Button
            title="Continue"
            onPress={() => setStep(2)}
            variant="primary"
            fullWidth
          />
          <Button
            title="Skip this step"
            onPress={() => setStep(2)}
            variant="ghost"
            fullWidth
          />
        </View>
      ),
    },
    // Step 2: Perspective check
    {
      content: (
        <View style={styles.stepContent}>
          <Text style={styles.promptText}>Will this matter in a week?</Text>
          <View style={styles.yesNoRow}>
            <Button
              title="Probably yes"
              onPress={() => { setMattersInAWeek(true); setStep(3); }}
              variant="secondary"
            />
            <Button
              title="Probably not"
              onPress={() => { setMattersInAWeek(false); setStep(3); }}
              variant="secondary"
            />
          </View>
          <Button
            title="I can't tell right now"
            onPress={() => setStep(3)}
            variant="ghost"
            fullWidth
          />
        </View>
      ),
    },
    // Step 3: Truth anchor
    {
      content: (
        <View style={styles.stepContent}>
          <Text style={styles.promptText}>
            One thing you know is true about yourself.
          </Text>
          <Text style={styles.subText}>Not what you're feeling right now. What you know.</Text>
          <TextInput
            style={styles.textInput}
            placeholder="I am..."
            placeholderTextColor={COLORS.light.textMuted}
            value={truth}
            onChangeText={setTruth}
            multiline
            accessibilityLabel="One thing you know is true about yourself"
          />
          <Button
            title="Continue"
            onPress={() => setStep(4)}
            variant="primary"
            fullWidth
          />
          <Button
            title="Skip"
            onPress={() => setStep(4)}
            variant="ghost"
            fullWidth
          />
        </View>
      ),
    },
    // Step 4: Closing
    {
      content: (
        <View style={styles.stepContent}>
          <Text style={styles.mainText}>Take a breath.{'\n'}You're okay.</Text>
          <Text style={styles.subText}>
            That wave was intense. It doesn't define you.
          </Text>
          <Button
            title="I'm feeling better"
            onPress={() => onComplete({ trigger, mattersInAWeek: mattersInAWeek ?? undefined, truth })}
            variant="primary"
            fullWidth
          />
          <Button
            title="I need more support"
            onPress={onDismiss}
            variant="secondary"
            fullWidth
          />
        </View>
      ),
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.progressRow}>
        {steps.map((_, i) => (
          <View
            key={i}
            style={[
              styles.progressDot,
              i <= step && styles.progressDotActive,
            ]}
          />
        ))}
      </View>
      {steps[step].content}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingTop: SPACING.xl,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.light.bgSecondary,
  },
  progressDotActive: {
    backgroundColor: COLORS.light.accentPrimary,
  },
  stepContent: {
    gap: SPACING.lg,
    alignItems: 'center',
  },
  mainText: {
    fontSize: 24,
    fontWeight: '600',
    color: COLORS.light.textPrimary,
    textAlign: 'center',
    lineHeight: 34,
  },
  promptText: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.light.textPrimary,
    textAlign: 'center',
  },
  subText: {
    fontSize: 15,
    color: COLORS.light.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  textInput: {
    width: '100%',
    minHeight: 80,
    borderWidth: 1,
    borderColor: COLORS.light.border,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    fontSize: 16,
    color: COLORS.light.textPrimary,
    backgroundColor: COLORS.light.bgSecondary,
    textAlignVertical: 'top',
  },
  yesNoRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
});
