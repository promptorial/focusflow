import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { InitiationMethod } from '../../types';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import Card from '../ui/Card';

interface InitiationMethodsProps {
  onSelect: (method: InitiationMethod) => void;
}

const METHODS: Array<{
  method: InitiationMethod;
  emoji: string;
  title: string;
  description: string;
}> = [
  {
    method: 'dice_roll',
    emoji: '🎲',
    title: 'Dice Roll',
    description: 'Let chance pick from your list',
  },
  {
    method: 'random_pick',
    emoji: '🎯',
    title: 'Random Pick',
    description: 'One task. Accept or re-roll.',
  },
  {
    method: 'five_minute_lie',
    emoji: '⏱',
    title: '5-Min Lie',
    description: '"Just 5 minutes." Then decide.',
  },
  {
    method: 'short_list',
    emoji: '📋',
    title: 'Short List',
    description: 'Pick from only 3 tasks.',
  },
  {
    method: 'break_it_down',
    emoji: '🧩',
    title: 'Break It Down',
    description: "What's the first tiny step?",
  },
];

export default function InitiationMethods({ onSelect }: InitiationMethodsProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Stuck? Pick one.</Text>
      <View style={styles.grid}>
        {METHODS.map(({ method, emoji, title, description }) => (
          <Card
            key={method}
            style={styles.methodCard}
            onPress={() => onSelect(method)}
          >
            <Text style={styles.emoji}>{emoji}</Text>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.description}>{description}</Text>
          </Card>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.lg,
  },
  header: {
    fontSize: 22,
    fontWeight: '600',
    color: COLORS.light.textPrimary,
    textAlign: 'center',
  },
  grid: {
    gap: SPACING.md,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    minHeight: 64,
  },
  emoji: {
    fontSize: 28,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.light.textPrimary,
  },
  description: {
    fontSize: 14,
    color: COLORS.light.textSecondary,
    flex: 1,
  },
});
