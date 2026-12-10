import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import { Task, TaskCategory, TaskPriority } from '../../types';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';
import Button from '../ui/Button';

const CATEGORIES: { id: TaskCategory; label: string; emoji: string }[] = [
  { id: 'work', label: 'Work', emoji: '💼' },
  { id: 'personal', label: 'Personal', emoji: '🏠' },
  { id: 'errand', label: 'Errand', emoji: '🛒' },
  { id: 'idea', label: 'Idea', emoji: '💡' },
  { id: 'later', label: 'Later', emoji: '⏰' },
];

const PRIORITIES: { id: TaskPriority; label: string; color: string }[] = [
  { id: 'low', label: '●', color: COLORS.light.textMuted },
  { id: 'medium', label: '●●', color: COLORS.light.accentPrimary },
  { id: 'high', label: '●●●', color: '#E8913A' },
];

interface BrainDumpProps {
  recentTasks: Task[];
  onCapture: (title: string, options?: { category?: TaskCategory; priority?: TaskPriority }) => void;
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function BrainDump({ recentTasks, onCapture }: BrainDumpProps) {
  const [text, setText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TaskCategory | null>(null);
  const [selectedPriority, setSelectedPriority] = useState<TaskPriority>('medium');
  const [showCaptured, setShowCaptured] = useState(false);

  useEffect(() => {
    if (showCaptured) {
      const timer = setTimeout(() => setShowCaptured(false), 1200);
      return () => clearTimeout(timer);
    }
  }, [showCaptured]);

  const handleSubmit = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onCapture(trimmed, {
      category: selectedCategory ?? undefined,
      priority: selectedPriority,
    });
    setText('');
    setSelectedCategory(null);
    setSelectedPriority('medium');
    setShowCaptured(true);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Brain Dump</Text>

      {showCaptured && (
        <View style={styles.capturedBanner}>
          <Text style={styles.capturedText}>Captured ✓</Text>
        </View>
      )}

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Quick thought before it vanishes..."
          placeholderTextColor={COLORS.light.textMuted}
          value={text}
          onChangeText={setText}
          onSubmitEditing={handleSubmit}
          returnKeyType="done"
          accessibilityLabel="Capture a quick thought"
        />
        <Button
          title="Catch"
          onPress={handleSubmit}
          variant="primary"
          size="sm"
          disabled={!text.trim()}
        />
      </View>

      {/* Category tags */}
      <View style={styles.tagRow}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[styles.tag, selectedCategory === cat.id && styles.tagActive]}
            onPress={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
            accessibilityLabel={`Category: ${cat.label}`}
            accessibilityState={{ selected: selectedCategory === cat.id }}
          >
            <Text style={[styles.tagText, selectedCategory === cat.id && styles.tagTextActive]}>
              {cat.emoji} {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Priority dots */}
      <View style={styles.priorityRow}>
        <Text style={styles.priorityLabel}>Priority:</Text>
        {PRIORITIES.map((p) => (
          <TouchableOpacity
            key={p.id}
            style={[styles.priorityButton, selectedPriority === p.id && styles.priorityButtonActive]}
            onPress={() => setSelectedPriority(p.id)}
            accessibilityLabel={`${p.id} priority`}
            accessibilityState={{ selected: selectedPriority === p.id }}
          >
            <Text style={[styles.priorityDots, { color: selectedPriority === p.id ? p.color : COLORS.light.textMuted }]}>
              {p.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {recentTasks.length > 0 && (
        <View style={styles.recentSection}>
          <Text style={styles.recentLabel}>Recent captures</Text>
          {recentTasks.slice(0, 5).map((task) => (
            <View key={task.id} style={styles.recentItem}>
              {task.category && (
                <Text style={styles.recentCategory}>
                  {CATEGORIES.find(c => c.id === task.category)?.emoji ?? '📋'}
                </Text>
              )}
              <Text style={styles.recentText} numberOfLines={1}>
                {task.title}
              </Text>
              <Text style={styles.recentTime}>{timeAgo(task.createdAt)}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.lg,
  },
  header: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.light.textPrimary,
  },
  inputRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: COLORS.light.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.lg,
    fontSize: 16,
    color: COLORS.light.textPrimary,
    backgroundColor: COLORS.light.bgSecondary,
  },
  recentSection: {
    gap: SPACING.sm,
  },
  recentLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.light.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  recentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.light.border,
  },
  recentText: {
    fontSize: 15,
    color: COLORS.light.textPrimary,
    flex: 1,
    marginRight: SPACING.md,
  },
  recentCategory: {
    fontSize: 14,
    marginRight: SPACING.sm,
  },
  recentTime: {
    fontSize: 12,
    color: COLORS.light.textMuted,
  },
  capturedBanner: {
    backgroundColor: COLORS.light.accentSecondary + '20',
    borderRadius: BORDER_RADIUS.sm,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    alignSelf: 'flex-start',
    marginBottom: SPACING.sm,
  },
  capturedText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#2D8A4E',
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  tag: {
    paddingVertical: 4,
    paddingHorizontal: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.light.bgSecondary,
  },
  tagActive: {
    backgroundColor: COLORS.light.accentPrimary + '20',
    borderWidth: 1,
    borderColor: COLORS.light.accentPrimary,
  },
  tagText: {
    fontSize: 13,
    color: COLORS.light.textSecondary,
  },
  tagTextActive: {
    color: COLORS.light.accentPrimary,
    fontWeight: '600' as const,
  },
  priorityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  priorityLabel: {
    fontSize: 13,
    color: COLORS.light.textMuted,
  },
  priorityButton: {
    paddingVertical: 4,
    paddingHorizontal: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
  },
  priorityButtonActive: {
    backgroundColor: COLORS.light.bgSecondary,
  },
  priorityDots: {
    fontSize: 12,
    letterSpacing: -2,
  },
});
