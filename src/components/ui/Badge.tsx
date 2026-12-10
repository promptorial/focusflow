import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';

interface BadgeProps {
  label: string;
  variant?: 'default' | 'success' | 'warm' | 'muted';
}

const VARIANT_STYLES = {
  default: {
    bg: COLORS.light.accentPrimary + '20',
    text: COLORS.light.accentPrimary,
  },
  success: {
    bg: COLORS.light.accentSecondary + '30',
    text: '#2D8A4E',
  },
  warm: {
    bg: COLORS.light.accentWarm + '30',
    text: '#B07830',
  },
  muted: {
    bg: COLORS.light.bgSecondary,
    text: COLORS.light.textMuted,
  },
};

export default function Badge({ label, variant = 'default' }: BadgeProps) {
  const variantStyle = VARIANT_STYLES[variant];

  return (
    <View style={[styles.badge, { backgroundColor: variantStyle.bg }]}>
      <Text style={[styles.text, { color: variantStyle.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '500',
  },
});
