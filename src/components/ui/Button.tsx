import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  fullWidth?: boolean;
  accessibilityLabel?: string;
}

const SIZE_CONFIG = {
  sm: { paddingVertical: 8, paddingHorizontal: 16, fontSize: 14, minHeight: 36 },
  md: { paddingVertical: 12, paddingHorizontal: 20, fontSize: 16, minHeight: 44 },
  lg: { paddingVertical: 16, paddingHorizontal: 24, fontSize: 18, minHeight: 52 },
};

export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  fullWidth = false,
  accessibilityLabel,
}: ButtonProps) {
  const sizeConfig = SIZE_CONFIG[size];

  const containerStyle: ViewStyle = {
    paddingVertical: sizeConfig.paddingVertical,
    paddingHorizontal: sizeConfig.paddingHorizontal,
    minHeight: sizeConfig.minHeight,
    alignSelf: fullWidth ? 'stretch' : 'center',
    opacity: disabled ? 0.5 : 1,
    ...(variant === 'primary' && styles.primaryContainer),
    ...(variant === 'secondary' && styles.secondaryContainer),
    ...(variant === 'ghost' && styles.ghostContainer),
  };

  const textStyle: TextStyle = {
    fontSize: sizeConfig.fontSize,
    fontWeight: '600',
    ...(variant === 'primary' && styles.primaryText),
    ...(variant === 'secondary' && styles.secondaryText),
    ...(variant === 'ghost' && styles.ghostText),
  };

  return (
    <TouchableOpacity
      style={[styles.base, containerStyle]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      accessibilityLabel={accessibilityLabel || title}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
    >
      <Text style={[styles.textBase, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  textBase: {
    textAlign: 'center',
  },
  primaryContainer: {
    backgroundColor: COLORS.light.accentPrimary,
  },
  primaryText: {
    color: '#FFFFFF',
  },
  secondaryContainer: {
    backgroundColor: COLORS.light.bgSecondary,
    borderWidth: 1,
    borderColor: COLORS.light.border,
  },
  secondaryText: {
    color: COLORS.light.textPrimary,
  },
  ghostContainer: {
    backgroundColor: 'transparent',
  },
  ghostText: {
    color: COLORS.light.accentPrimary,
  },
});
