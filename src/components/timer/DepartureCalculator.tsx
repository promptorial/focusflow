import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';

interface Props {
  onSetReminder: (readyTime: Date) => void;
}

const HOUR_OPTIONS = [
  '08:00', '09:00', '10:00', '11:00', '12:00',
  '13:00', '14:00', '15:00', '16:00', '17:00',
  '18:00', '19:00',
];

function formatTimeStr(date: Date): string {
  const h = date.getHours();
  const m = date.getMinutes();
  const ampm = h >= 12 ? 'PM' : 'AM';
  const displayH = h % 12 || 12;
  return `${displayH}:${m.toString().padStart(2, '0')} ${ampm}`;
}

export default function DepartureCalculator({ onSetReminder }: Props) {
  const [appointmentTime, setAppointmentTime] = useState<string | null>(null);
  const [travelMinutes, setTravelMinutes] = useState('15');
  const [prepMinutes, setPrepMinutes] = useState('15');
  const [reminderSet, setReminderSet] = useState(false);

  const travel = parseInt(travelMinutes, 10) || 0;
  const prep = parseInt(prepMinutes, 10) || 0;

  let arriveDate: Date | null = null;
  let leaveDate: Date | null = null;
  let readyDate: Date | null = null;

  if (appointmentTime) {
    const [hours, minutes] = appointmentTime.split(':').map(Number);
    arriveDate = new Date();
    arriveDate.setHours(hours, minutes, 0, 0);

    leaveDate = new Date(arriveDate.getTime() - travel * 60000);
    readyDate = new Date(leaveDate.getTime() - prep * 60000);
  }

  const handleSetReminder = () => {
    if (readyDate) {
      onSetReminder(readyDate);
      setReminderSet(true);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Departure Calculator</Text>
      <Text style={styles.description}>
        Work backwards from your appointment so you're never late.
      </Text>

      {/* Appointment time */}
      <Text style={styles.label}>When do you need to be there?</Text>
      <View style={styles.timeGrid}>
        {HOUR_OPTIONS.map((t) => {
          const [h] = t.split(':').map(Number);
          const ampm = h >= 12 ? 'PM' : 'AM';
          const displayH = h % 12 || 12;
          return (
            <TouchableOpacity
              key={t}
              style={[
                styles.timeChip,
                appointmentTime === t && styles.timeChipSelected,
              ]}
              onPress={() => { setAppointmentTime(t); setReminderSet(false); }}
              accessibilityLabel={`${displayH} ${ampm}`}
              accessibilityState={{ selected: appointmentTime === t }}
            >
              <Text
                style={[
                  styles.timeChipText,
                  appointmentTime === t && styles.timeChipTextSelected,
                ]}
              >
                {displayH} {ampm}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Travel time */}
      <Text style={styles.label}>How long to get there? (minutes)</Text>
      <TextInput
        style={styles.minuteInput}
        value={travelMinutes}
        onChangeText={(v) => { setTravelMinutes(v.replace(/[^0-9]/g, '')); setReminderSet(false); }}
        keyboardType="numeric"
        accessibilityLabel="Travel time in minutes"
      />

      {/* Prep time */}
      <Text style={styles.label}>How long to get ready? (minutes)</Text>
      <TextInput
        style={styles.minuteInput}
        value={prepMinutes}
        onChangeText={(v) => { setPrepMinutes(v.replace(/[^0-9]/g, '')); setReminderSet(false); }}
        keyboardType="numeric"
        accessibilityLabel="Preparation time in minutes"
      />

      {/* Timeline result */}
      {readyDate && leaveDate && arriveDate && (
        <View style={styles.timeline}>
          <View style={styles.timelineStep}>
            <View style={[styles.dot, styles.dotReady]} />
            <View style={styles.timelineContent}>
              <Text style={styles.timelineLabel}>Start getting ready</Text>
              <Text style={styles.timelineTime}>{formatTimeStr(readyDate)}</Text>
            </View>
          </View>
          <View style={styles.timelineLine} />
          <View style={styles.timelineStep}>
            <View style={[styles.dot, styles.dotLeave]} />
            <View style={styles.timelineContent}>
              <Text style={styles.timelineLabel}>Leave</Text>
              <Text style={styles.timelineTime}>{formatTimeStr(leaveDate)}</Text>
            </View>
          </View>
          <View style={styles.timelineLine} />
          <View style={styles.timelineStep}>
            <View style={[styles.dot, styles.dotArrive]} />
            <View style={styles.timelineContent}>
              <Text style={styles.timelineLabel}>Arrive</Text>
              <Text style={styles.timelineTime}>{formatTimeStr(arriveDate)}</Text>
            </View>
          </View>
        </View>
      )}

      {readyDate && !reminderSet && (
        <TouchableOpacity
          style={styles.reminderButton}
          onPress={handleSetReminder}
          accessibilityLabel={`Set reminder at ${formatTimeStr(readyDate)}`}
        >
          <Text style={styles.reminderButtonText}>
            Remind me at {formatTimeStr(readyDate)}
          </Text>
        </TouchableOpacity>
      )}

      {reminderSet && (
        <View style={styles.reminderConfirm}>
          <Text style={styles.reminderConfirmText}>
            ✓ Reminder set for {readyDate ? formatTimeStr(readyDate) : ''}
          </Text>
        </View>
      )}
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
    fontSize: FONT_SIZES.default.h2,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.textPrimary,
    marginBottom: SPACING.sm,
  },
  description: {
    fontSize: FONT_SIZES.default.bodySmall,
    color: COLORS.light.textSecondary,
    marginBottom: SPACING.xl,
  },
  label: {
    fontSize: FONT_SIZES.default.body,
    fontWeight: FONT_WEIGHTS.medium,
    color: COLORS.light.textPrimary,
    marginBottom: SPACING.sm,
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  timeChip: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.light.bgSecondary,
    minHeight: 44,
    minWidth: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeChipSelected: {
    backgroundColor: COLORS.light.accentPrimary + '20',
    borderWidth: 1,
    borderColor: COLORS.light.accentPrimary,
  },
  timeChipText: {
    fontSize: FONT_SIZES.default.bodySmall,
    fontWeight: FONT_WEIGHTS.medium,
    color: COLORS.light.textSecondary,
  },
  timeChipTextSelected: {
    color: COLORS.light.accentPrimary,
  },
  minuteInput: {
    borderWidth: 1,
    borderColor: COLORS.light.border,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.default.body,
    color: COLORS.light.textPrimary,
    marginBottom: SPACING.xl,
    minHeight: 48,
    width: 100,
  },
  timeline: {
    marginVertical: SPACING.xl,
    paddingLeft: SPACING.md,
  },
  timelineStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  dotReady: { backgroundColor: COLORS.light.accentPrimary },
  dotLeave: { backgroundColor: COLORS.light.accentWarm },
  dotArrive: { backgroundColor: COLORS.light.accentSecondary },
  timelineLine: {
    width: 2,
    height: 24,
    backgroundColor: COLORS.light.border,
    marginLeft: 6,
  },
  timelineContent: {
    flex: 1,
  },
  timelineLabel: {
    fontSize: FONT_SIZES.default.bodySmall,
    color: COLORS.light.textSecondary,
  },
  timelineTime: {
    fontSize: FONT_SIZES.default.h3,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.textPrimary,
  },
  reminderButton: {
    backgroundColor: COLORS.light.accentPrimary,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    minHeight: 52,
    justifyContent: 'center',
  },
  reminderButtonText: {
    fontSize: FONT_SIZES.default.body,
    fontWeight: FONT_WEIGHTS.semibold,
    color: '#FFFFFF',
  },
  reminderConfirm: {
    backgroundColor: COLORS.light.accentSecondary + '20',
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  reminderConfirmText: {
    fontSize: FONT_SIZES.default.body,
    fontWeight: FONT_WEIGHTS.medium,
    color: '#2D8A4E',
  },
});
