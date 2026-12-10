import React from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  Switch,
  TouchableOpacity,
  StyleSheet,
  Pressable,
} from 'react-native';
import {
  FontScale,
  TapTargetSize,
  LineSpacing,
  LetterSpacing,
  DarkMode,
} from '../../types';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useAccessibilityStore } from '../../stores/useAccessibilityStore';
import Button from '../ui/Button';

interface AccessibilityPanelProps {
  visible: boolean;
  onDismiss: () => void;
}

function SegmentedControl<T extends string>({
  options,
  selected,
  onSelect,
  labels,
}: {
  options: T[];
  selected: T;
  onSelect: (value: T) => void;
  labels?: Record<T, string>;
}) {
  return (
    <View style={segStyles.container}>
      {options.map((option) => (
        <TouchableOpacity
          key={option}
          style={[
            segStyles.segment,
            option === selected && segStyles.segmentActive,
          ]}
          onPress={() => onSelect(option)}
          accessibilityRole="button"
          accessibilityState={{ selected: option === selected }}
        >
          <Text
            style={[
              segStyles.segmentText,
              option === selected && segStyles.segmentTextActive,
            ]}
          >
            {labels?.[option] || option}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const segStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.light.bgSecondary,
    borderRadius: BORDER_RADIUS.sm,
    padding: 2,
  },
  segment: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.sm - 2,
  },
  segmentActive: {
    backgroundColor: COLORS.light.cardBg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.light.textSecondary,
  },
  segmentTextActive: {
    color: COLORS.light.accentPrimary,
    fontWeight: '600',
  },
});

function SettingRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <View style={rowStyles.row}>
      <Text style={rowStyles.label}>{label}</Text>
      {children}
    </View>
  );
}

const rowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.light.border,
  },
  label: {
    fontSize: 15,
    color: COLORS.light.textPrimary,
    flex: 1,
  },
});

export default function AccessibilityPanel({
  visible,
  onDismiss,
}: AccessibilityPanelProps) {
  const store = useAccessibilityStore();
  const updateSetting = store.updateSetting;

  // Read settings directly from persisted store
  const settings = {
    fontScale: store.fontScale,
    fontBold: store.fontWeight === 'bold',
    dyslexiaFont: store.dyslexiaFont,
    lineSpacing: store.lineSpacing,
    letterSpacing: store.letterSpacing,
    highContrast: store.highContrast,
    monochrome: store.monochrome,
    darkMode: store.darkMode,
    reduceMotion: store.reduceMotion,
    reduceComplexity: store.reduceComplexity,
    tapTargetSize: store.tapTargetSize,
  };

  const update = (patch: Partial<typeof settings>) => {
    // Write each changed key to the persisted store
    if (patch.fontScale !== undefined) updateSetting('fontScale', patch.fontScale);
    if (patch.fontBold !== undefined) updateSetting('fontWeight', patch.fontBold ? 'bold' : 'regular');
    if (patch.dyslexiaFont !== undefined) updateSetting('dyslexiaFont', patch.dyslexiaFont);
    if (patch.lineSpacing !== undefined) updateSetting('lineSpacing', patch.lineSpacing);
    if (patch.letterSpacing !== undefined) updateSetting('letterSpacing', patch.letterSpacing);
    if (patch.highContrast !== undefined) updateSetting('highContrast', patch.highContrast);
    if (patch.monochrome !== undefined) updateSetting('monochrome', patch.monochrome);
    if (patch.darkMode !== undefined) updateSetting('darkMode', patch.darkMode);
    if (patch.reduceMotion !== undefined) updateSetting('reduceMotion', patch.reduceMotion);
    if (patch.reduceComplexity !== undefined) updateSetting('reduceComplexity', patch.reduceComplexity);
    if (patch.tapTargetSize !== undefined) updateSetting('tapTargetSize', patch.tapTargetSize);
  };

  const applyPreset = (preset: string) => {
    switch (preset) {
      case 'lowVision':
        store.applyLowVisionPreset();
        break;
      case 'sensory':
        store.applySensorySensitivePreset();
        break;
      case 'dyslexia':
        store.applyDyslexiaPreset();
        break;
      case 'motor':
        store.applyMotorDifficultyPreset();
        break;
    }
  };

  const resetAll = () => store.resetToDefaults();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onDismiss}
    >
      <Pressable style={styles.overlay} onPress={onDismiss} />
      <View style={styles.panel}>
        <View style={styles.handle} />
        <View style={styles.headerRow}>
          <Text style={styles.header}>Accessibility</Text>
          <TouchableOpacity onPress={onDismiss} accessibilityLabel="Close accessibility panel">
            <Text style={styles.closeButton}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Quick Presets */}
          <Text style={styles.sectionTitle}>Quick Presets</Text>
          <View style={styles.presetRow}>
            <Button title="Low Vision" onPress={() => applyPreset('lowVision')} variant="secondary" size="sm" />
            <Button title="Sensory" onPress={() => applyPreset('sensory')} variant="secondary" size="sm" />
            <Button title="Dyslexia" onPress={() => applyPreset('dyslexia')} variant="secondary" size="sm" />
            <Button title="Motor" onPress={() => applyPreset('motor')} variant="secondary" size="sm" />
          </View>

          {/* Text & Readability */}
          <Text style={styles.sectionTitle}>Text & Readability</Text>
          <SettingRow label="Font size">
            <View style={{ width: 180 }}>
              <SegmentedControl
                options={['default', 'large', 'extra_large'] as FontScale[]}
                selected={settings.fontScale}
                onSelect={(v) => update({ fontScale: v })}
                labels={{ default: 'A', large: 'A+', extra_large: 'A++' }}
              />
            </View>
          </SettingRow>
          <SettingRow label="Bold text">
            <Switch
              value={settings.fontBold}
              onValueChange={(v) => update({ fontBold: v })}
              trackColor={{ true: COLORS.light.accentPrimary }}
            />
          </SettingRow>
          <SettingRow label="Dyslexia-friendly font">
            <Switch
              value={settings.dyslexiaFont}
              onValueChange={(v) => update({ dyslexiaFont: v })}
              trackColor={{ true: COLORS.light.accentPrimary }}
            />
          </SettingRow>
          <SettingRow label="Line spacing">
            <View style={{ width: 180 }}>
              <SegmentedControl
                options={['normal', 'relaxed', 'wide'] as LineSpacing[]}
                selected={settings.lineSpacing}
                onSelect={(v) => update({ lineSpacing: v })}
              />
            </View>
          </SettingRow>
          <SettingRow label="Letter spacing">
            <View style={{ width: 180 }}>
              <SegmentedControl
                options={['normal', 'wide', 'extra_wide'] as LetterSpacing[]}
                selected={settings.letterSpacing}
                onSelect={(v) => update({ letterSpacing: v })}
                labels={{ normal: 'Normal', wide: 'Wide', extra_wide: 'Extra' }}
              />
            </View>
          </SettingRow>

          {/* Colours & Contrast */}
          <Text style={styles.sectionTitle}>Colours & Contrast</Text>
          <SettingRow label="High contrast">
            <Switch
              value={settings.highContrast}
              onValueChange={(v) => update({ highContrast: v })}
              trackColor={{ true: COLORS.light.accentPrimary }}
            />
          </SettingRow>
          <SettingRow label="Monochrome">
            <Switch
              value={settings.monochrome}
              onValueChange={(v) => update({ monochrome: v })}
              trackColor={{ true: COLORS.light.accentPrimary }}
            />
          </SettingRow>
          <SettingRow label="Theme">
            <View style={{ width: 180 }}>
              <SegmentedControl
                options={['system', 'light', 'dark'] as DarkMode[]}
                selected={settings.darkMode}
                onSelect={(v) => update({ darkMode: v as DarkMode })}
                labels={{ system: 'Auto', light: 'Light', dark: 'Dark' }}
              />
            </View>
          </SettingRow>

          {/* Motion & Sensory */}
          <Text style={styles.sectionTitle}>Motion & Sensory</Text>
          <SettingRow label="Reduce motion">
            <Switch
              value={settings.reduceMotion}
              onValueChange={(v) => update({ reduceMotion: v })}
              trackColor={{ true: COLORS.light.accentPrimary }}
            />
          </SettingRow>
          <SettingRow label="Reduce visual complexity">
            <Switch
              value={settings.reduceComplexity}
              onValueChange={(v) => update({ reduceComplexity: v })}
              trackColor={{ true: COLORS.light.accentPrimary }}
            />
          </SettingRow>

          {/* Interaction */}
          <Text style={styles.sectionTitle}>Interaction</Text>
          <SettingRow label="Tap target size">
            <View style={{ width: 180 }}>
              <SegmentedControl
                options={['normal', 'large', 'extra_large'] as TapTargetSize[]}
                selected={settings.tapTargetSize}
                onSelect={(v) => update({ tapTargetSize: v })}
                labels={{ normal: 'Normal', large: 'Large', extra_large: 'XL' }}
              />
            </View>
          </SettingRow>

          {/* Reset */}
          <View style={styles.resetSection}>
            <Button
              title="Reset all to defaults"
              onPress={resetAll}
              variant="ghost"
              fullWidth
            />
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  panel: {
    backgroundColor: COLORS.light.bgPrimary,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
    paddingBottom: 34,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.light.textMuted,
    alignSelf: 'center',
    marginTop: SPACING.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  header: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.light.textPrimary,
  },
  closeButton: {
    fontSize: 20,
    color: COLORS.light.textMuted,
    padding: SPACING.sm,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.light.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: SPACING.xl,
    marginBottom: SPACING.sm,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  resetSection: {
    marginTop: SPACING.xxl,
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.light.border,
  },
});
