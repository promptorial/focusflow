// ============================================================
// Weekly Insights Service — Pattern detection and actionable insights
// ============================================================

import { MedicationLog, EmotionLog, RoutineStepLog, TimerSession, EmotionType } from '../types';

export interface Insight {
  id: string;
  type:
    | 'medication_timing'
    | 'routine_completion'
    | 'emotion_pattern'
    | 'best_day'
    | 'medication_effectiveness'
    | 'timer_usage'
    | 'keep_going';
  title: string;
  description: string;
  actionable: string;
}

export interface WeeklyData {
  medicationLogs: MedicationLog[];
  emotionLogs: EmotionLog[];
  routineLogs: Array<{
    date: string;
    completedSteps: number;
    totalSteps: number;
    routineName: string;
  }>;
  timerSessions: TimerSession[];
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function generateWeeklyInsights(data: WeeklyData): Insight[] {
  const insights: Insight[] = [];
  let insightIndex = 0;

  const totalDataPoints =
    data.medicationLogs.length +
    data.emotionLogs.length +
    data.routineLogs.length +
    data.timerSessions.length;

  if (totalDataPoints < 5) {
    return [
      {
        id: 'keep-going-0',
        type: 'keep_going',
        title: 'Building your patterns',
        description:
          'A few more days of data and your personal insights will appear here.',
        actionable: 'Keep logging — even partial days count.',
      },
    ];
  }

  // --- Medication timing insight ---
  const takenLogs = data.medicationLogs.filter((l) => l.status === 'taken' && l.takenAt);
  if (takenLogs.length >= 3) {
    const earlyLogs = takenLogs.filter((l) => {
      const hour = new Date(l.takenAt!).getHours();
      return hour < 8;
    });
    const lateLogs = takenLogs.filter((l) => {
      const hour = new Date(l.takenAt!).getHours();
      return hour >= 8;
    });

    const earlyEffectiveness = averageEffectiveness(earlyLogs);
    const lateEffectiveness = averageEffectiveness(lateLogs);

    if (earlyLogs.length >= 2 && earlyEffectiveness > lateEffectiveness && lateEffectiveness > 0) {
      insights.push({
        id: `insight-${insightIndex++}`,
        type: 'medication_timing',
        title: 'Early meds, better focus',
        description: `Your effectiveness ratings are higher on days you took medication before 8am.`,
        actionable: 'Try keeping your dose time before 8am this week.',
      });
    } else if (takenLogs.length >= 5) {
      const adherenceRate = Math.round((takenLogs.length / 7) * 100);
      if (adherenceRate >= 70) {
        insights.push({
          id: `insight-${insightIndex++}`,
          type: 'medication_timing',
          title: 'Consistent medication',
          description: `You took your medication ${takenLogs.length} out of 7 days. That's solid consistency.`,
          actionable: 'Consistency matters more than perfection.',
        });
      }
    }
  }

  // --- Routine completion insight ---
  if (data.routineLogs.length >= 3) {
    const completionRates = data.routineLogs.map(
      (l) => (l.totalSteps > 0 ? l.completedSteps / l.totalSteps : 0)
    );
    const avgCompletion = completionRates.reduce((a, b) => a + b, 0) / completionRates.length;
    const daysWithAnyCompletion = data.routineLogs.filter((l) => l.completedSteps > 0).length;

    if (daysWithAnyCompletion >= 5) {
      insights.push({
        id: `insight-${insightIndex++}`,
        type: 'routine_completion',
        title: 'Routine champion',
        description: `You started your routine ${daysWithAnyCompletion} out of 7 days. That's real consistency.`,
        actionable: 'Starting is the hardest part — and you did it.',
      });
    } else if (daysWithAnyCompletion >= 3) {
      const totalCompleted = data.routineLogs.reduce((sum, l) => sum + l.completedSteps, 0);
      insights.push({
        id: `insight-${insightIndex++}`,
        type: 'routine_completion',
        title: 'Building momentum',
        description: `You completed ${totalCompleted} routine steps across ${daysWithAnyCompletion} days this week.`,
        actionable: 'Every step counts, even on partial days.',
      });
    }
  }

  // --- Emotion pattern insight ---
  if (data.emotionLogs.length >= 5) {
    // Find most common emotion
    const emotionCounts: Record<string, number> = {};
    for (const log of data.emotionLogs) {
      emotionCounts[log.emotion] = (emotionCounts[log.emotion] || 0) + 1;
    }
    const sortedEmotions = Object.entries(emotionCounts).sort((a, b) => b[1] - a[1]);
    const topEmotion = sortedEmotions[0];

    // Find time-of-day pattern for negative emotions
    const negativeEmotions: EmotionType[] = [
      'anxious', 'frustrated', 'sad', 'overwhelmed', 'rejected',
      'restless', 'triggered', 'overstimulated', 'irritable',
    ];
    const negativeLogs = data.emotionLogs.filter((l) =>
      negativeEmotions.includes(l.emotion)
    );

    if (negativeLogs.length >= 3) {
      const hourCounts: Record<string, number> = {
        morning: 0,
        afternoon: 0,
        evening: 0,
      };
      for (const log of negativeLogs) {
        const hour = new Date(log.loggedAt).getHours();
        if (hour < 12) hourCounts.morning++;
        else if (hour < 17) hourCounts.afternoon++;
        else hourCounts.evening++;
      }
      const peakTime = Object.entries(hourCounts).sort((a, b) => b[1] - a[1])[0];
      if (peakTime[1] >= 2) {
        insights.push({
          id: `insight-${insightIndex++}`,
          type: 'emotion_pattern',
          title: `${peakTime[0].charAt(0).toUpperCase() + peakTime[0].slice(1)} is your trickiest time`,
          description: `You tend to feel most ${topEmotion[0]} in the ${peakTime[0]}. This might connect to your medication timing.`,
          actionable: `Plan lighter tasks for the ${peakTime[0]} if you can.`,
        });
      }
    } else if (topEmotion) {
      const positiveEmotions: EmotionType[] = [
        'calm', 'energized', 'content', 'hopeful', 'grateful',
      ];
      if (positiveEmotions.includes(topEmotion[0] as EmotionType)) {
        insights.push({
          id: `insight-${insightIndex++}`,
          type: 'emotion_pattern',
          title: 'Mostly good vibes',
          description: `Your most common feeling this week was "${topEmotion[0]}" (${topEmotion[1]} times). That's worth noticing.`,
          actionable: 'Take a moment to appreciate the good days.',
        });
      }
    }
  }

  // --- Best day insight ---
  if (data.routineLogs.length >= 5 && data.medicationLogs.length >= 3) {
    const dayScores: Record<string, number> = {};
    for (const log of data.routineLogs) {
      const dayName = DAYS[new Date(log.date).getDay()];
      const completionRate = log.totalSteps > 0 ? log.completedSteps / log.totalSteps : 0;
      dayScores[dayName] = (dayScores[dayName] || 0) + completionRate;
    }
    // Add medication adherence
    for (const log of data.medicationLogs) {
      const dayName = DAYS[new Date(log.date).getDay()];
      if (log.status === 'taken') {
        dayScores[dayName] = (dayScores[dayName] || 0) + 0.5;
      }
    }

    const bestDay = Object.entries(dayScores).sort((a, b) => b[1] - a[1])[0];
    if (bestDay && bestDay[1] > 1) {
      insights.push({
        id: `insight-${insightIndex++}`,
        type: 'best_day',
        title: `${bestDay[0]} was your day`,
        description: `${bestDay[0]} scored highest this week — routines completed, meds on track.`,
        actionable: 'What was different that day? Worth replicating.',
      });
    }
  }

  // --- Medication effectiveness insight ---
  const logsWithEffectiveness = data.medicationLogs.filter(
    (l) => l.effectiveness !== null && l.effectiveness !== undefined
  );
  if (logsWithEffectiveness.length >= 3) {
    const avgEffectiveness =
      logsWithEffectiveness.reduce((sum, l) => sum + (l.effectiveness ?? 0), 0) /
      logsWithEffectiveness.length;

    insights.push({
      id: `insight-${insightIndex++}`,
      type: 'medication_effectiveness',
      title: 'Medication check-in',
      description: `Your average medication effectiveness this week: ${avgEffectiveness.toFixed(1)}/5.`,
      actionable:
        avgEffectiveness >= 3.5
          ? 'Things seem to be working. Worth noting for your doctor.'
          : 'Below your best — consider mentioning this at your next appointment.',
    });
  }

  // --- Timer usage insight ---
  if (data.timerSessions.length >= 1) {
    const totalMinutes = data.timerSessions.reduce(
      (sum, s) => sum + s.actualSeconds / 60,
      0
    );
    const hours = Math.floor(totalMinutes / 60);
    const mins = Math.round(totalMinutes % 60);

    insights.push({
      id: `insight-${insightIndex++}`,
      type: 'timer_usage',
      title: 'Focused time logged',
      description:
        hours > 0
          ? `You logged ${hours}h ${mins}m of focused time this week across ${data.timerSessions.length} sessions.`
          : `You logged ${mins} minutes of focused time across ${data.timerSessions.length} sessions.`,
      actionable: 'Every timed session is a win, no matter how short.',
    });
  }

  // If we still have no insights, give encouragement
  if (insights.length === 0) {
    insights.push({
      id: 'keep-going-0',
      type: 'keep_going',
      title: 'Building your patterns',
      description:
        'A few more days of data and your personal insights will appear here.',
      actionable: 'Keep logging — even partial days count.',
    });
  }

  return insights;
}

// -- Helpers --

function averageEffectiveness(logs: MedicationLog[]): number {
  const withRating = logs.filter(
    (l) => l.effectiveness !== null && l.effectiveness !== undefined
  );
  if (withRating.length === 0) return 0;
  return (
    withRating.reduce((sum, l) => sum + (l.effectiveness ?? 0), 0) /
    withRating.length
  );
}
