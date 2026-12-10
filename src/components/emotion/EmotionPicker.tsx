import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { EmotionType, CORE_EMOTIONS } from '../../types';
import { EMOTION_CONFIG, COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';

interface EmotionPickerProps {
  onSelect: (emotion: EmotionType) => void;
  emotions?: EmotionType[];
}

export default function EmotionPicker({
  onSelect,
  emotions = CORE_EMOTIONS,
}: EmotionPickerProps) {
  return (
    <View style={styles.grid}>
      {emotions.map((emotion) => {
        const config = EMOTION_CONFIG[emotion];
        if (!config) return null;

        return (
          <TouchableOpacity
            key={emotion}
            style={[styles.emotionButton, { borderColor: config.color + '60' }]}
            onPress={() => onSelect(emotion)}
            activeOpacity={0.7}
            accessibilityLabel={`I feel ${config.label}`}
            accessibilityRole="button"
          >
            <Text style={styles.emoji}>{config.emoji}</Text>
            <Text style={styles.label}>{config.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    justifyContent: 'center',
  },
  emotionButton: {
    width: '45%',
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.light.cardBg,
    borderWidth: 1.5,
  },
  emoji: {
    fontSize: 24,
  },
  label: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.light.textPrimary,
  },
});
