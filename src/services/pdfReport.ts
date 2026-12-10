// ============================================================
// Doctor Report Service — HTML report generation
// ============================================================

import { Medication, MedicationLog, EmotionLog, EmotionType } from '../types';
import { EMOTION_CONFIG } from '../constants/theme';

export interface ReportData {
  medications: Medication[];
  medicationLogs: MedicationLog[];
  emotionLogs: EmotionLog[];
  routineLogs: Array<{
    date: string;
    completedSteps: number;
    totalSteps: number;
    routineName: string;
  }>;
  sideEffects: Array<{ effect: string; severity: number; date: string }>;
  dateRange: { start: string; end: string };
}

export function generateDoctorReport(data: ReportData): string {
  const { medications, medicationLogs, emotionLogs, routineLogs, sideEffects, dateRange } = data;

  // --- Medication adherence ---
  const medSections = medications.map((med) => {
    const logs = medicationLogs.filter((l) => l.medicationId === med.id);
    const taken = logs.filter((l) => l.status === 'taken').length;
    const total = logs.length;
    const adherenceRate = total > 0 ? Math.round((taken / total) * 100) : 0;

    const effectivenessLogs = logs.filter(
      (l) => l.effectiveness !== null && l.effectiveness !== undefined
    );
    const avgEffectiveness =
      effectivenessLogs.length > 0
        ? (
            effectivenessLogs.reduce((s, l) => s + (l.effectiveness ?? 0), 0) /
            effectivenessLogs.length
          ).toFixed(1)
        : 'Not rated';

    const notes = logs
      .filter((l) => l.notes && l.notes.trim())
      .map((l) => `<li>${escapeHtml(l.notes!)} <span class="date">(${l.date})</span></li>`)
      .join('');

    return `
      <div class="med-card">
        <h3>${escapeHtml(med.name)} ${med.dosageMg}mg</h3>
        <p class="generic">${escapeHtml(med.genericName)}</p>
        <div class="stats-row">
          <div class="stat">
            <span class="stat-value">${adherenceRate}%</span>
            <span class="stat-label">Adherence</span>
          </div>
          <div class="stat">
            <span class="stat-value">${avgEffectiveness}${typeof avgEffectiveness === 'string' ? '' : '/5'}</span>
            <span class="stat-label">Avg Effectiveness</span>
          </div>
          <div class="stat">
            <span class="stat-value">${taken}/${total}</span>
            <span class="stat-label">Days Taken</span>
          </div>
        </div>
        ${notes ? `<div class="notes"><h4>Patient Notes</h4><ul>${notes}</ul></div>` : ''}
      </div>
    `;
  });

  // --- Emotion patterns ---
  const emotionCounts: Record<string, number> = {};
  for (const log of emotionLogs) {
    emotionCounts[log.emotion] = (emotionCounts[log.emotion] || 0) + 1;
  }
  const sortedEmotions = Object.entries(emotionCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const emotionRows = sortedEmotions
    .map(
      ([emotion, count]) =>
        `<tr><td>${EMOTION_CONFIG[emotion]?.label ?? emotion}</td><td>${count}</td></tr>`
    )
    .join('');

  // --- Time of day patterns ---
  const timeSlots = { morning: 0, afternoon: 0, evening: 0, night: 0 };
  for (const log of emotionLogs) {
    const hour = new Date(log.loggedAt).getHours();
    if (hour < 12) timeSlots.morning++;
    else if (hour < 17) timeSlots.afternoon++;
    else if (hour < 21) timeSlots.evening++;
    else timeSlots.night++;
  }

  // --- Routine adherence ---
  const routineCompletionRates = routineLogs.map((l) =>
    l.totalSteps > 0 ? Math.round((l.completedSteps / l.totalSteps) * 100) : 0
  );
  const avgRoutineCompletion =
    routineCompletionRates.length > 0
      ? Math.round(
          routineCompletionRates.reduce((a, b) => a + b, 0) /
            routineCompletionRates.length
        )
      : 0;

  // --- Side effects ---
  const sideEffectCounts: Record<string, number> = {};
  for (const se of sideEffects) {
    sideEffectCounts[se.effect] = (sideEffectCounts[se.effect] || 0) + 1;
  }
  const sideEffectRows = Object.entries(sideEffectCounts)
    .sort((a, b) => b[1] - a[1])
    .map(
      ([effect, count]) =>
        `<tr><td>${escapeHtml(formatSideEffect(effect))}</td><td>${count} reports</td></tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>ADHD Tracker — Patient Report</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    color: #2D2D3A; background: #FFFFFF; padding: 32px; max-width: 800px; margin: 0 auto;
    line-height: 1.6;
  }
  .header { border-bottom: 2px solid #6C63FF; padding-bottom: 16px; margin-bottom: 24px; }
  .header h1 { font-size: 22px; color: #2D2D3A; }
  .header .date-range { font-size: 14px; color: #6B7280; margin-top: 4px; }
  h2 { font-size: 18px; color: #2D2D3A; margin: 24px 0 12px; border-bottom: 1px solid #E5E7EB; padding-bottom: 8px; }
  h3 { font-size: 16px; color: #2D2D3A; margin-bottom: 4px; }
  .generic { font-size: 13px; color: #6B7280; margin-bottom: 12px; }
  .med-card { background: #F9FAFB; border-radius: 8px; padding: 16px; margin-bottom: 12px; }
  .stats-row { display: flex; gap: 24px; margin-top: 8px; }
  .stat { text-align: center; }
  .stat-value { display: block; font-size: 20px; font-weight: 600; color: #6C63FF; }
  .stat-label { display: block; font-size: 12px; color: #6B7280; }
  table { width: 100%; border-collapse: collapse; margin: 8px 0; }
  th, td { text-align: left; padding: 8px 12px; border-bottom: 1px solid #E5E7EB; font-size: 14px; }
  th { background: #F9FAFB; font-weight: 600; color: #6B7280; font-size: 12px; text-transform: uppercase; }
  .notes { margin-top: 12px; }
  .notes h4 { font-size: 13px; color: #6B7280; margin-bottom: 4px; }
  .notes ul { padding-left: 20px; }
  .notes li { font-size: 13px; margin-bottom: 4px; }
  .date { color: #9CA3AF; font-size: 12px; }
  .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #E5E7EB; font-size: 12px; color: #9CA3AF; text-align: center; }
  @media print { body { padding: 16px; } .header { page-break-after: avoid; } }
</style>
</head>
<body>
  <div class="header">
    <h1>ADHD Daily Routine Tracker — Patient Report</h1>
    <div class="date-range">${escapeHtml(dateRange.start)} to ${escapeHtml(dateRange.end)}</div>
  </div>

  <h2>Medications</h2>
  ${medSections.length > 0 ? medSections.join('') : '<p>No medications tracked during this period.</p>'}

  <h2>Emotional Patterns</h2>
  ${
    sortedEmotions.length > 0
      ? `<table>
          <thead><tr><th>Emotion</th><th>Frequency</th></tr></thead>
          <tbody>${emotionRows}</tbody>
        </table>
        <p style="font-size: 13px; color: #6B7280; margin-top: 8px;">
          Time distribution: Morning ${timeSlots.morning}, Afternoon ${timeSlots.afternoon}, Evening ${timeSlots.evening}, Night ${timeSlots.night}
        </p>`
      : '<p>No emotion check-ins recorded during this period.</p>'
  }

  <h2>Routine Adherence</h2>
  ${
    routineLogs.length > 0
      ? `<p>Average routine completion: <strong>${avgRoutineCompletion}%</strong> across ${routineLogs.length} logged days.</p>`
      : '<p>No routine data recorded during this period.</p>'
  }

  ${
    sideEffectRows
      ? `<h2>Reported Side Effects</h2>
         <table>
           <thead><tr><th>Side Effect</th><th>Frequency</th></tr></thead>
           <tbody>${sideEffectRows}</tbody>
         </table>`
      : ''
  }

  <div class="footer">
    <p>Generated by ADHD Daily Routine Tracker</p>
    <p>This report is not a medical document. It is a summary of self-reported data intended to support clinical conversations.</p>
  </div>
</body>
</html>`;
}

// -- Helpers --

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatSideEffect(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
