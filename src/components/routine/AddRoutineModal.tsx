import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Modal,
  SafeAreaView,
  StyleSheet,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';

interface AddRoutineModalProps {
  visible: boolean;
  onClose: () => void;
  onCreate: (name: string) => void;
}

export default function AddRoutineModal({ visible, onClose, onCreate }: AddRoutineModalProps) {
  const [name, setName] = useState('');

  const handleCreate = () => {
    if (name.trim()) {
      onCreate(name.trim());
      setName('');
    }
  };

  const handleClose = () => {
    setName('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <View style={styles.header}>
            <TouchableOpacity onPress={handleClose}>
              <Text style={styles.cancel}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.title}>New Routine</Text>
            <TouchableOpacity onPress={handleCreate}>
              <Text style={[styles.save, !name.trim() && { opacity: 0.3 }]}>Create</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.body}>
            <Text style={styles.label}>What do you want to call it?</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="e.g., Work startup, Gym prep, Afternoon reset"
              placeholderTextColor={COLORS.light.textMuted}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleCreate}
            />
            <Text style={styles.hint}>
              You can add steps after creating the routine.
            </Text>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.light.bgPrimary,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.light.border,
  },
  cancel: {
    fontSize: FONT_SIZES.default.body,
    color: COLORS.light.textSecondary,
  },
  title: {
    fontSize: FONT_SIZES.default.h3,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.textPrimary,
  },
  save: {
    fontSize: FONT_SIZES.default.body,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.accentPrimary,
  },
  body: {
    padding: SPACING.lg,
    paddingTop: SPACING.xl,
  },
  label: {
    fontSize: FONT_SIZES.default.body,
    color: COLORS.light.textPrimary,
    fontWeight: FONT_WEIGHTS.medium,
    marginBottom: SPACING.md,
  },
  input: {
    backgroundColor: COLORS.light.cardBg,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    fontSize: FONT_SIZES.default.body,
    color: COLORS.light.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.light.border,
    marginBottom: SPACING.md,
  },
  hint: {
    fontSize: FONT_SIZES.default.caption,
    color: COLORS.light.textMuted,
  },
});
