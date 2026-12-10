import React, { useState } from 'react';
import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import { COLORS, SPACING } from '../../constants/theme';
import AccessibilityPanel from './AccessibilityPanel';

interface AccessibilityButtonProps {
  hasCustomSettings?: boolean;
}

export default function AccessibilityButton({
  hasCustomSettings = false,
}: AccessibilityButtonProps) {
  const [panelVisible, setPanelVisible] = useState(false);

  return (
    <>
      <TouchableOpacity
        style={styles.button}
        onPress={() => setPanelVisible(true)}
        activeOpacity={0.7}
        accessibilityLabel="Accessibility settings"
        accessibilityRole="button"
        accessibilityHint="Opens accessibility options panel"
      >
        <Text style={styles.icon}>♿</Text>
        {hasCustomSettings && <View style={styles.badge} />}
      </TouchableOpacity>

      <AccessibilityPanel
        visible={panelVisible}
        onDismiss={() => setPanelVisible(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.light.cardBg,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
    zIndex: 100,
  },
  icon: {
    fontSize: 20,
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.light.accentPrimary,
  },
});
