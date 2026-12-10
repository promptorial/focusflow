import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, SPACING } from '../../src/constants/theme';
import { useAccessibility } from '../../src/context/AccessibilityContext';
import { useSettingsStore } from '../../src/stores/useSettingsStore';

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, string> = {
    'my-day': '☀️',
    meds: '💊',
    time: '⏰',
    'check-in': '💜',
    unstuck: '✨',
  };

  return (
    <View style={styles.iconContainer}>
      <Text style={[styles.icon, focused && styles.iconFocused]}>
        {icons[name] || '•'}
      </Text>
    </View>
  );
}

export default function TabLayout() {
  const { t } = useTranslation();
  const { colors } = useAccessibility();
  const hiddenTabs = useSettingsStore((s) => s.hiddenTabs);
  const tabLabels = useSettingsStore((s) => s.tabLabels);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: [styles.tabBar, { backgroundColor: colors.cardBg, borderTopColor: colors.border }],
        tabBarActiveTintColor: colors.accentPrimary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tabs.Screen
        name="my-day"
        options={{
          title: tabLabels['my-day'] || t('tabs.myDay'),
          tabBarIcon: ({ focused }) => <TabIcon name="my-day" focused={focused} />,
          tabBarAccessibilityLabel: t('tabAccessibility.myDay'),
        }}
      />
      <Tabs.Screen
        name="meds"
        options={{
          title: tabLabels['meds'] || t('tabs.meds'),
          tabBarIcon: ({ focused }) => <TabIcon name="meds" focused={focused} />,
          tabBarAccessibilityLabel: t('tabAccessibility.meds'),
          href: hiddenTabs.includes('meds') ? null : undefined,
        }}
      />
      <Tabs.Screen
        name="time"
        options={{
          title: tabLabels['time'] || t('tabs.time'),
          tabBarIcon: ({ focused }) => <TabIcon name="time" focused={focused} />,
          tabBarAccessibilityLabel: t('tabAccessibility.time'),
          href: hiddenTabs.includes('time') ? null : undefined,
        }}
      />
      <Tabs.Screen
        name="check-in"
        options={{
          title: tabLabels['check-in'] || t('tabs.checkIn'),
          tabBarIcon: ({ focused }) => <TabIcon name="check-in" focused={focused} />,
          tabBarAccessibilityLabel: t('tabAccessibility.checkIn'),
          href: hiddenTabs.includes('check-in') ? null : undefined,
        }}
      />
      <Tabs.Screen
        name="unstuck"
        options={{
          title: tabLabels['unstuck'] || t('tabs.unstuck'),
          tabBarIcon: ({ focused }) => <TabIcon name="unstuck" focused={focused} />,
          tabBarAccessibilityLabel: t('tabAccessibility.unstuck'),
          href: hiddenTabs.includes('unstuck') ? null : undefined,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.light.cardBg,
    borderTopColor: COLORS.light.border,
    borderTopWidth: 1,
    height: 84,
    paddingBottom: 20,
    paddingTop: 8,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 28,
    height: 28,
  },
  icon: {
    fontSize: 22,
  },
  iconFocused: {
    transform: [{ scale: 1.1 }],
  },
});
