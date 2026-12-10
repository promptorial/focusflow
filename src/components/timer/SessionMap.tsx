import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';

interface Session {
  taskName: string | null;
  startedAt: string;
  actualSeconds: number;
  mode: string;
}

interface Props {
  sessions: Session[];
}

const DAY_START_HOUR = 6;
const DAY_END_HOUR = 24;
const TOTAL_HOURS = DAY_END_HOUR - DAY_START_HOUR;

const MODE_COLORS: Record<string, string> = {
  focus: COLORS.light.accentPrimary,
  estimation: COLORS.light.accentWarm,
  routine_step: COLORS.light.accentSecondary,
};

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function formatTimeFromDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function SessionMap({ sessions }: Props) {
  const now = new Date();
  const currentHour = now.getHours() + now.getMinutes() / 60;
  const currentPosition =
    Math.max(0, Math.min(1, (currentHour - DAY_START_HOUR) / TOTAL_HOURS));

  const totalFocusSeconds = sessions.reduce((sum, s) => sum + s.actualSeconds, 0);

  if (sessions.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.heading}>Today's Sessions</Text>
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>
            No sessions yet today. Start a timer to begin mapping your day.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Today's Sessions</Text>
      <Text style={styles.totalTime}>
        {formatDuration(totalFocusSeconds)} of focused time today
      </Text>

      {/* Timeline bar */}
      <View style={styles.timelineBar}>
        {/* Hour markers */}
        {Array.from({ length: TOTAL_HOURS + 1 }, (_, i) => {
          const hour = DAY_START_HOUR + i;
          if (hour % 3 !== 0 && hour !== DAY_START_HOUR) return null;
          const left = `${(i / TOTAL_HOURS) * 100}%`;
          return (
            <View key={hour} style={[styles.hourMarker, { left: left as any }]}>
              <View style={styles.hourTick} />
              <Text style={styles.hourLabel}>
                {hour === 0 || hour === 24 ? '12a' : hour === 12 ? '12p' : hour > 12 ? `${hour - 12}p` : `${hour}a`}
              </Text>
            </View>
          );
        })}

        {/* Session blocks */}
        {sessions.map((session, index) => {
          const startDate = new Date(session.startedAt);
          const startHour = startDate.getHours() + startDate.getMinutes() / 60;
          const durationHours = session.actualSeconds / 3600;

          const left = Math.max(0, (startHour - DAY_START_HOUR) / TOTAL_HOURS) * 100;
          const width = Math.max(0.5, (durationHours / TOTAL_HOURS) * 100);
          const color = MODE_COLORS[session.mode] || COLORS.light.accentPrimary;

          return (
            <View
              key={index}
              style={[
                styles.sessionBlock,
                {
                  left: `${left}%` as any,
                  width: `${Math.min(width, 100 - left)}%` as any,
                  backgroundColor: color,
                },
              ]}
              accessibilityLabel={`${session.taskName || 'Session'}: ${formatDuration(session.actualSeconds)} starting at ${formatTimeFromDate(session.startedAt)}`}
            />
          );
        })}

        {/* Current time marker */}
        <View
          style={[styles.nowMarker, { left: `${currentPosition * 100}%` as any }]}
        />
      </View>

      {/* Session list */}
      <View style={styles.sessionList}>
        {sessions.map((session, index) => (
          <View key={index} style={styles.sessionRow}>
            <View
              style={[
                styles.sessionDot,
                { backgroundColor: MODE_COLORS[session.mode] || COLORS.light.accentPrimary },
              ]}
            />
            <View style={styles.sessionInfo}>
              <Text style={styles.sessionName}>
                {session.taskName || 'Focus session'}
              </Text>
              <Text style={styles.sessionMeta}>
                {formatTimeFromDate(session.startedAt)} · {formatDuration(session.actualSeconds)}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.light.cardBg,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  heading: {
    fontSize: FONT_SIZES.default.h3,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.textPrimary,
    marginBottom: SPACING.xs,
  },
  totalTime: {
    fontSize: FONT_SIZES.default.bodySmall,
    color: COLORS.light.textSecondary,
    marginBottom: SPACING.lg,
  },
  emptyState: {
    paddingVertical: SPACING.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: FONT_SIZES.default.body,
    color: COLORS.light.textSecondary,
    textAlign: 'center',
  },
  timelineBar: {
    height: 32,
    backgroundColor: COLORS.light.bgSecondary,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.lg,
    position: 'relative',
    overflow: 'hidden',
  },
  hourMarker: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    alignItems: 'center',
  },
  hourTick: {
    width: 1,
    height: 6,
    backgroundColor: COLORS.light.textMuted,
  },
  hourLabel: {
    fontSize: 8,
    color: COLORS.light.textMuted,
    marginTop: 1,
  },
  sessionBlock: {
    position: 'absolute',
    top: 4,
    height: 24,
    borderRadius: 4,
    minWidth: 4,
  },
  nowMarker: {
    position: 'absolute',
    top: 0,
    width: 2,
    height: 32,
    backgroundColor: COLORS.light.accentWarm,
  },
  sessionList: {
    gap: SPACING.md,
  },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  sessionDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  sessionInfo: {
    flex: 1,
  },
  sessionName: {
    fontSize: FONT_SIZES.default.body,
    color: COLORS.light.textPrimary,
    fontWeight: FONT_WEIGHTS.medium,
  },
  sessionMeta: {
    fontSize: FONT_SIZES.default.caption,
    color: COLORS.light.textMuted,
    marginTop: 1,
  },
});
