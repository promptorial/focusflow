import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path, Line, Circle, Text as SvgText } from 'react-native-svg';
import { Medication } from '../../types';
import { COLORS, SPACING } from '../../constants/theme';

interface MedicationCurveViewProps {
  medication: Medication;
  doseTime: string | null;
  currentTime: Date;
  chartWidth?: number;
}

const DEFAULT_CHART_WIDTH = Dimensions.get('window').width - 64;
const CHART_HEIGHT = 140;
const PADDING = { top: 20, bottom: 30, left: 10, right: 10 };

function minutesSinceDose(doseTime: string, currentTime: Date): number {
  const [hours, minutes] = doseTime.split(':').map(Number);
  const doseDate = new Date(currentTime);
  doseDate.setHours(hours, minutes, 0, 0);
  return (currentTime.getTime() - doseDate.getTime()) / 60000;
}

function buildCurvePath(
  onset: number,
  peak: number,
  duration: number,
  drawWidth: number,
  drawHeight: number,
): string {
  const scaleX = (min: number) => PADDING.left + (min / duration) * drawWidth;
  const scaleY = (level: number) => PADDING.top + drawHeight * (1 - level);

  const x0 = scaleX(0);
  const y0 = scaleY(0);
  const xOnset = scaleX(onset);
  const yOnset = scaleY(0.3);
  const xPeak = scaleX(peak);
  const yPeak = scaleY(1);
  const xEnd = scaleX(duration);
  const yEnd = scaleY(0);

  return [
    `M ${x0} ${y0}`,
    `C ${x0 + (xOnset - x0) * 0.5} ${y0}, ${xOnset - (xOnset - x0) * 0.3} ${yOnset}, ${xOnset} ${yOnset}`,
    `C ${xOnset + (xPeak - xOnset) * 0.3} ${yOnset}, ${xPeak - (xPeak - xOnset) * 0.3} ${yPeak}, ${xPeak} ${yPeak}`,
    `C ${xPeak + (xEnd - xPeak) * 0.3} ${yPeak}, ${xEnd - (xEnd - xPeak) * 0.4} ${yEnd + 10}, ${xEnd} ${yEnd}`,
  ].join(' ');
}

function getPhaseLabel(minutesElapsed: number, onset: number, peak: number, duration: number): string {
  if (minutesElapsed < 0) return 'Not yet taken';
  if (minutesElapsed < onset) return 'Building up';
  if (minutesElapsed < peak + (duration - peak) * 0.3) return 'Peak window';
  if (minutesElapsed < duration) return 'Wearing off';
  return 'Worn off';
}

function getPhaseLabelColor(label: string): string {
  switch (label) {
    case 'Building up': return COLORS.light.accentWarm;
    case 'Peak window': return COLORS.light.accentPrimary;
    case 'Wearing off': return COLORS.light.textMuted;
    default: return COLORS.light.textSecondary;
  }
}

export default function MedicationCurveView({
  medication,
  doseTime,
  currentTime,
  chartWidth: chartWidthProp,
}: MedicationCurveViewProps) {
  const CHART_WIDTH = chartWidthProp ?? DEFAULT_CHART_WIDTH;
  const DRAW_WIDTH = CHART_WIDTH - PADDING.left - PADDING.right;
  const DRAW_HEIGHT = CHART_HEIGHT - PADDING.top - PADDING.bottom;

  if (!doseTime || !medication.onsetMinutes || !medication.peakMinutes || !medication.durationMinutes) {
    return (
      <View style={styles.container}>
        <Text style={styles.steadyStateText}>
          {medication.releaseType === 'steady_state'
            ? 'This medication builds up over days, not hours. Consistency matters more than timing.'
            : 'Log a dose to see your medication curve.'}
        </Text>
      </View>
    );
  }

  const elapsed = minutesSinceDose(doseTime, currentTime);
  const duration = medication.durationMinutes;
  const curveX = PADDING.left + Math.max(0, Math.min(elapsed / duration, 1)) * DRAW_WIDTH;
  const path = buildCurvePath(medication.onsetMinutes, medication.peakMinutes, duration, DRAW_WIDTH, DRAW_HEIGHT);
  const phaseLabel = getPhaseLabel(elapsed, medication.onsetMinutes, medication.peakMinutes, duration);
  const phaseLabelColor = getPhaseLabelColor(phaseLabel);

  const formatTime = (mins: number): string => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    const [doseH, doseM] = doseTime.split(':').map(Number);
    const totalM = doseH * 60 + doseM + mins;
    const displayH = Math.floor(totalM / 60) % 24;
    const displayM = totalM % 60;
    return `${displayH.toString().padStart(2, '0')}:${displayM.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container} accessibilityLabel={`Medication curve: ${phaseLabel}`}>
      <View style={styles.labelRow}>
        <Text style={[styles.phaseLabel, { color: phaseLabelColor }]}>
          {phaseLabel}
        </Text>
        {phaseLabel === 'Peak window' && (
          <Text style={styles.tipText}>Good time for your hardest task</Text>
        )}
        {phaseLabel === 'Wearing off' && (
          <Text style={styles.tipText}>Easier tasks now</Text>
        )}
      </View>

      <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
        <Path d={path} fill="none" stroke={COLORS.light.accentPrimary} strokeWidth={2.5} />
        <Path
          d={path}
          fill={COLORS.light.accentPrimary}
          fillOpacity={0.08}
          stroke="none"
        />
        {elapsed >= 0 && elapsed <= duration && (
          <>
            <Line
              x1={curveX} y1={PADDING.top}
              x2={curveX} y2={CHART_HEIGHT - PADDING.bottom}
              stroke={COLORS.light.accentWarm}
              strokeWidth={1.5}
              strokeDasharray="4,3"
            />
            <Circle cx={curveX} cy={PADDING.top} r={4} fill={COLORS.light.accentWarm} />
            <SvgText
              x={curveX}
              y={PADDING.top - 6}
              textAnchor="middle"
              fontSize={10}
              fill={COLORS.light.textSecondary}
            >
              Now
            </SvgText>
          </>
        )}

        <SvgText x={PADDING.left} y={CHART_HEIGHT - 8} fontSize={10} fill={COLORS.light.textMuted}>
          {formatTime(0)}
        </SvgText>
        <SvgText
          x={PADDING.left + DRAW_WIDTH}
          y={CHART_HEIGHT - 8}
          textAnchor="end"
          fontSize={10}
          fill={COLORS.light.textMuted}
        >
          {formatTime(duration)}
        </SvgText>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: SPACING.sm,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  phaseLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  tipText: {
    fontSize: 13,
    color: COLORS.light.textSecondary,
    fontStyle: 'italic',
  },
  steadyStateText: {
    fontSize: 14,
    color: COLORS.light.textSecondary,
    textAlign: 'center',
    paddingVertical: SPACING.lg,
    lineHeight: 20,
  },
});
