import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';
import { RoutineStep } from '../../types';
import { generateId } from '../../utils/id';

interface RoutineEditorProps {
  routineName: string;
  steps: RoutineStep[];
  onSave: (name: string, steps: RoutineStep[]) => void;
  onCancel: () => void;
  visible: boolean;
}

const DURATION_PRESETS = [1, 2, 5, 10, 15, 20, 30];

export default function RoutineEditor({
  routineName: initialName,
  steps: initialSteps,
  onSave,
  onCancel,
  visible,
}: RoutineEditorProps) {
  const [name, setName] = useState(initialName);
  const [steps, setSteps] = useState<RoutineStep[]>(initialSteps);
  const [newStepTitle, setNewStepTitle] = useState('');
  const [newStepDuration, setNewStepDuration] = useState(5);

  const handleAddStep = () => {
    if (!newStepTitle.trim()) return;
    const newStep: RoutineStep = {
      id: generateId(),
      routineId: '',
      title: newStepTitle.trim(),
      estimatedMinutes: newStepDuration,
      sortOrder: steps.length,
      isOptional: false,
    };
    setSteps((prev) => [...prev, newStep]);
    setNewStepTitle('');
    setNewStepDuration(5);
  };

  const handleRemoveStep = (stepId: string) => {
    setSteps((prev) => prev.filter((s) => s.id !== stepId));
  };

  const handleMoveStep = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= steps.length) return;
    const newSteps = [...steps];
    [newSteps[index], newSteps[newIndex]] = [newSteps[newIndex], newSteps[index]];
    setSteps(newSteps.map((s, i) => ({ ...s, sortOrder: i })));
  };

  const totalMinutes = steps.reduce((sum, s) => sum + s.estimatedMinutes, 0);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={onCancel}
            style={styles.headerButton}
            accessibilityLabel="Cancel editing"
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Routine</Text>
          <TouchableOpacity
            onPress={() => onSave(name, steps)}
            style={styles.headerButton}
            accessibilityLabel="Save routine"
          >
            <Text style={styles.saveText}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Routine name */}
          <Text style={styles.label}>Routine Name</Text>
          <TextInput
            style={styles.nameInput}
            value={name}
            onChangeText={setName}
            placeholder="e.g., Morning Routine"
            placeholderTextColor={COLORS.light.textMuted}
            accessibilityLabel="Routine name"
          />

          {/* Steps list */}
          <Text style={styles.label}>
            Steps ({steps.length}) · ~{totalMinutes} minutes total
          </Text>

          {steps.map((step, index) => (
            <View key={step.id} style={styles.stepRow}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>{step.title}</Text>
                <Text style={styles.stepDuration}>
                  {step.estimatedMinutes} min
                </Text>
              </View>
              <View style={styles.stepActions}>
                {index > 0 && (
                  <TouchableOpacity
                    onPress={() => handleMoveStep(index, 'up')}
                    style={styles.moveButton}
                    accessibilityLabel={`Move ${step.title} up`}
                  >
                    <Text style={styles.moveText}>↑</Text>
                  </TouchableOpacity>
                )}
                {index < steps.length - 1 && (
                  <TouchableOpacity
                    onPress={() => handleMoveStep(index, 'down')}
                    style={styles.moveButton}
                    accessibilityLabel={`Move ${step.title} down`}
                  >
                    <Text style={styles.moveText}>↓</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={() => handleRemoveStep(step.id)}
                  style={styles.removeButton}
                  accessibilityLabel={`Remove ${step.title}`}
                >
                  <Text style={styles.removeText}>✕</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}

          {/* Add new step */}
          <View style={styles.addSection}>
            <Text style={styles.addLabel}>Add a step</Text>
            <TextInput
              style={styles.addInput}
              value={newStepTitle}
              onChangeText={setNewStepTitle}
              placeholder="e.g., Pack bag"
              placeholderTextColor={COLORS.light.textMuted}
              onSubmitEditing={handleAddStep}
              returnKeyType="done"
              accessibilityLabel="New step name"
            />
            <Text style={styles.durationLabel}>Estimated time</Text>
            <View style={styles.durationPresets}>
              {DURATION_PRESETS.map((d) => (
                <TouchableOpacity
                  key={d}
                  style={[
                    styles.durationButton,
                    newStepDuration === d && styles.durationButtonActive,
                  ]}
                  onPress={() => setNewStepDuration(d)}
                  accessibilityLabel={`${d} minutes`}
                  accessibilityState={{ selected: newStepDuration === d }}
                >
                  <Text
                    style={[
                      styles.durationText,
                      newStepDuration === d && styles.durationTextActive,
                    ]}
                  >
                    {d}m
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={[
                styles.addButton,
                !newStepTitle.trim() && styles.addButtonDisabled,
              ]}
              onPress={handleAddStep}
              disabled={!newStepTitle.trim()}
              accessibilityLabel="Add step to routine"
            >
              <Text style={styles.addButtonText}>+ Add Step</Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.light.bgPrimary },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.light.border, paddingTop: 60 },
  headerButton: { padding: SPACING.sm, minWidth: 60 },
  headerTitle: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary },
  cancelText: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textSecondary },
  saveText: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.accentPrimary, textAlign: 'right' },
  scrollView: { flex: 1, paddingHorizontal: SPACING.lg },
  label: { fontSize: FONT_SIZES.default.bodySmall, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginTop: SPACING.xl, marginBottom: SPACING.sm },
  nameInput: { backgroundColor: COLORS.light.cardBg, borderRadius: BORDER_RADIUS.md, padding: SPACING.lg, fontSize: FONT_SIZES.default.body, color: COLORS.light.textPrimary, borderWidth: 1, borderColor: COLORS.light.border },
  stepRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.light.cardBg, borderRadius: BORDER_RADIUS.md, padding: SPACING.md, marginBottom: SPACING.sm, gap: SPACING.md },
  stepNumber: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.light.bgSecondary, alignItems: 'center', justifyContent: 'center' },
  stepNumberText: { fontSize: FONT_SIZES.default.bodySmall, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textSecondary },
  stepContent: { flex: 1 },
  stepTitle: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.medium, color: COLORS.light.textPrimary },
  stepDuration: { fontSize: FONT_SIZES.default.caption, color: COLORS.light.textMuted, marginTop: 2 },
  stepActions: { flexDirection: 'row', gap: SPACING.xs },
  moveButton: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.light.bgSecondary, alignItems: 'center', justifyContent: 'center' },
  moveText: { fontSize: 14, color: COLORS.light.textSecondary },
  removeButton: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.light.bgSecondary, alignItems: 'center', justifyContent: 'center' },
  removeText: { fontSize: 14, color: COLORS.light.textMuted },
  addSection: { marginTop: SPACING.lg, backgroundColor: COLORS.light.cardBg, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg },
  addLabel: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary, marginBottom: SPACING.md },
  addInput: { borderWidth: 1, borderColor: COLORS.light.border, borderRadius: BORDER_RADIUS.md, padding: SPACING.md, fontSize: FONT_SIZES.default.body, color: COLORS.light.textPrimary, marginBottom: SPACING.md },
  durationLabel: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, marginBottom: SPACING.sm },
  durationPresets: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg, flexWrap: 'wrap' },
  durationButton: { paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md, borderRadius: BORDER_RADIUS.sm, backgroundColor: COLORS.light.bgSecondary, minHeight: 36, justifyContent: 'center' },
  durationButtonActive: { backgroundColor: COLORS.light.accentPrimary + '20', borderWidth: 1, borderColor: COLORS.light.accentPrimary },
  durationText: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary },
  durationTextActive: { color: COLORS.light.accentPrimary, fontWeight: FONT_WEIGHTS.semibold },
  addButton: { backgroundColor: COLORS.light.accentPrimary, borderRadius: BORDER_RADIUS.md, paddingVertical: SPACING.md, alignItems: 'center', minHeight: 44 },
  addButtonDisabled: { backgroundColor: COLORS.light.bgSecondary },
  addButtonText: { fontSize: FONT_SIZES.default.body, fontWeight: FONT_WEIGHTS.semibold, color: '#FFFFFF' },
});
