import { useWindowDimensions } from 'react-native';

export type DeviceType = 'phone' | 'tablet';

export function useResponsive() {
  const { width, height } = useWindowDimensions();

  const deviceType: DeviceType = width >= 768 ? 'tablet' : 'phone';
  const isTablet = deviceType === 'tablet';
  const isLandscape = width > height;

  // Responsive columns
  const columns = isTablet ? (isLandscape ? 3 : 2) : 1;

  // Responsive content width (max 600px on tablet for readability)
  const contentWidth = isTablet ? Math.min(width * 0.7, 600) : width;

  // Responsive padding
  const screenPadding = isTablet ? 32 : 16;

  // Chart/curve width (responsive, not hardcoded)
  const chartWidth = Math.min(width - (screenPadding * 2) - 32, 500);

  // Timer size (responsive)
  const timerSize = Math.min(width - (screenPadding * 2) - 40, 280);

  return {
    width,
    height,
    deviceType,
    isTablet,
    isLandscape,
    columns,
    contentWidth,
    screenPadding,
    chartWidth,
    timerSize,
  };
}
