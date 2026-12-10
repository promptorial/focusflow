import { useMemo } from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import Svg, { Path, Line } from 'react-native-svg';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';
import { MedicationProfile } from '../../types';
import { calculateCurvePoints, getCurrentPhase, CurvePoint } from '../../services/pharmacokinetics';

interface MedicationCurveInlineProps {
  profile: MedicationProfile;
  takenAt: string;
}

export default function MedicationCurveInline({ profile, takenAt }: MedicationCurveInlineProps) {
  if (!takenAt || profile.curveShape === 'steady_state_buildup') return null;

  const { width: screenWidth } = useWindowDimensions();
  const width = screenWidth - SPACING.lg * 4;
  const height = 120;
  const padding = 20;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  const curvePoints = useMemo(
    () => calculateCurvePoints(profile, 60),
    [profile.id]
  );

  if (!curvePoints) return null;

  const duration = profile.durationMinutes ?? 0;
  const doseTime = new Date(takenAt);
  const nowTime = new Date();
  const elapsedMinutes = (nowTime.getTime() - doseTime.getTime()) / 60000;

  // Convert curve points to SVG path
  const pathData = curvePoints
    .map((pt: CurvePoint, i: number) => {
      const x = padding + (pt.minutesFromDose / duration) * chartWidth;
      const y = padding + chartHeight * (1 - pt.effectLevel);
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  // Fill path
  const lastPt = curvePoints[curvePoints.length - 1];
  const lastX = padding + (lastPt.minutesFromDose / duration) * chartWidth;
  const fillData = `${pathData} L ${lastX.toFixed(1)} ${(padding + chartHeight).toFixed(1)} L ${padding} ${(padding + chartHeight).toFixed(1)} Z`;

  // Current time marker
  const currentT = Math.min(elapsedMinutes / duration, 1);
  const currentX = padding + currentT * chartWidth;

  // Get phase from the pharmacokinetics service
  const phaseInfo = getCurrentPhase(profile, doseTime, nowTime);

  const phaseColorMap: Record<string, string> = {
    not_taken: COLORS.light.textMuted,
    building_up: COLORS.light.accentWarm,
    approaching_peak: COLORS.light.accentPrimary,
    peak_window: COLORS.light.accentPrimary,
    wearing_off: COLORS.light.accentWarm,
    worn_off: COLORS.light.textMuted,
  };

  const phaseColor = phaseColorMap[phaseInfo.phase] || COLORS.light.textMuted;

  return (
    <View accessibilityLabel={`Medication curve: ${phaseInfo.label}`}>
      <Svg width={width} height={height}>
        <Path d={fillData} fill={COLORS.light.accentPrimary + '15'} />
        <Path
          d={pathData}
          fill="none"
          stroke={COLORS.light.accentPrimary}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        {elapsedMinutes > 0 && elapsedMinutes < duration && (
          <Line
            x1={currentX}
            y1={padding - 5}
            x2={currentX}
            y2={padding + chartHeight + 5}
            stroke={COLORS.light.accentWarm}
            strokeWidth={2}
            strokeDasharray="4,4"
          />
        )}
      </Svg>
      <View style={styles.phaseLabel}>
        <View style={[styles.phaseDot, { backgroundColor: phaseColor }]} />
        <Text style={[styles.phaseText, { color: phaseColor }]}>{phaseInfo.label}</Text>
      </View>
      {phaseInfo.suggestion ? (
        <Text style={styles.phaseSuggestion}>{phaseInfo.suggestion}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  phaseLabel: { flexDirection: 'row', alignItems: 'center', marginTop: SPACING.sm },
  phaseDot: { width: 8, height: 8, borderRadius: 4, marginRight: SPACING.sm },
  phaseText: { fontSize: FONT_SIZES.default.bodySmall, fontWeight: FONT_WEIGHTS.medium },
  phaseSuggestion: { fontSize: FONT_SIZES.default.caption, color: COLORS.light.textMuted, marginTop: 2, marginLeft: 16 },
});
