import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView, Switch } from 'react-native';
import { router } from 'expo-router';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../src/constants/theme';
import { useAccessibilityStore } from '../../src/stores/useAccessibilityStore';
import { useAccessibility } from '../../src/context/AccessibilityContext';
import { useSettingsStore } from '../../src/stores/useSettingsStore';
import MedicalDisclaimer from '../../src/components/ui/MedicalDisclaimer';

const TAB_ICONS: Record<string, string> = {
  'my-day': '☀️',
  'meds': '💊',
  'time': '⏰',
  'check-in': '💜',
  'unstuck': '✨',
};

export default function SettingsScreen() {
  const { colors, fontSizes } = useAccessibility();
  const darkMode = useAccessibilityStore((s) => s.darkMode);
  const updateSetting = useAccessibilityStore((s) => s.updateSetting);
  const hiddenTabs = useSettingsStore((s) => s.hiddenTabs);
  const tabOrder = useSettingsStore((s) => s.tabOrder);
  const tabLabels = useSettingsStore((s) => s.tabLabels);
  const toggleTabVisibility = useSettingsStore((s) => s.toggleTabVisibility);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Settings</Text>

        {/* Account */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.card}>
            <Text style={styles.cardText}>
              Sign up to sync across devices and keep your data safe.
            </Text>
            <TouchableOpacity style={styles.signUpButton}>
              <Text style={styles.signUpText}>Create Account</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Display */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Display</Text>
          <View style={styles.card}>
            <View style={styles.settingRow}>
              <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>Dark Mode</Text>
              <Switch
                value={darkMode === 'dark'}
                onValueChange={(v) => updateSetting('darkMode', v ? 'dark' : 'light')}
                trackColor={{ false: colors.border, true: colors.accentPrimary }}
                accessibilityLabel="Toggle dark mode"
              />
            </View>
          </View>
        </View>

        {/* Navigation — inline tab toggles */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Navigation</Text>
          <View style={styles.card}>
            <Text style={styles.settingHint}>
              Choose which tabs to show. My Day is always visible.
            </Text>
            {tabOrder.map((tabId) => {
              const isHidden = hiddenTabs.includes(tabId);
              const isMyDay = tabId === 'my-day';
              return (
                <View key={tabId} style={styles.tabToggleRow}>
                  <Text style={styles.tabToggleIcon}>{TAB_ICONS[tabId] || ''}</Text>
                  <Text style={[styles.settingLabel, { flex: 1 }]}>{tabLabels[tabId] || tabId}</Text>
                  {isMyDay ? (
                    <Text style={styles.alwaysOnText}>Always on</Text>
                  ) : (
                    <Switch
                      value={!isHidden}
                      onValueChange={() => toggleTabVisibility(tabId)}
                      trackColor={{ false: colors.border, true: colors.accentPrimary }}
                      accessibilityLabel={`Toggle ${tabLabels[tabId] || tabId} tab`}
                    />
                  )}
                </View>
              );
            })}
          </View>
        </View>

        {/* Notifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          <View style={styles.card}>
            <TouchableOpacity style={styles.linkRow}>
              <Text style={styles.linkText}>Medication Reminders</Text>
              <Text style={styles.linkArrow}>→</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkRow}>
              <Text style={styles.linkText}>Routine Reminders</Text>
              <Text style={styles.linkArrow}>→</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Premium */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Premium</Text>
          <TouchableOpacity style={styles.premiumCard}>
            <Text style={styles.premiumTitle}>Unlock Premium</Text>
            <Text style={styles.premiumPrice}>$6.99/month</Text>
            <Text style={styles.premiumDesc}>
              Medication insights, weekly reports, advanced timers, and more.
            </Text>
          </TouchableOpacity>
        </View>

        {/* Data */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Data</Text>
          <View style={styles.card}>
            <TouchableOpacity style={styles.linkRow} onPress={() => router.push('/settings/export')}>
              <Text style={styles.linkText}>Export Data</Text>
              <Text style={styles.linkArrow}>{'→'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkRow} onPress={() => router.push('/settings/sharing')}>
              <Text style={styles.linkText}>Share with Family / Partner</Text>
              <Text style={styles.linkArrow}>{'→'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkRow}>
              <Text style={[styles.linkText, { color: COLORS.light.textMuted }]}>Delete All Data</Text>
              <Text style={styles.linkArrow}>{'→'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Legal */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Legal</Text>
          <View style={styles.card}>
            <TouchableOpacity style={styles.linkRow} onPress={() => router.push('/legal/privacy')}>
              <Text style={styles.linkText}>Privacy Policy</Text>
              <Text style={styles.linkArrow}>{'→'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkRow} onPress={() => router.push('/legal/terms')}>
              <Text style={styles.linkText}>Terms of Service</Text>
              <Text style={styles.linkArrow}>{'→'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Medical Disclaimer */}
        <MedicalDisclaimer variant="compact" />

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.versionText}>FocusFlow v1.0.0</Text>
          <Text style={styles.versionText}>Made with 💜 for the ADHD community</Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.light.bgPrimary },
  scrollContent: { paddingHorizontal: SPACING.lg },
  title: { fontSize: FONT_SIZES.default.h1, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textPrimary, marginBottom: SPACING.xl, marginTop: SPACING.lg },
  section: { marginBottom: SPACING.xl },
  sectionTitle: { fontSize: FONT_SIZES.default.bodySmall, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: SPACING.sm },
  card: { backgroundColor: COLORS.light.cardBg, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg },
  cardText: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textSecondary, marginBottom: SPACING.md },
  signUpButton: { backgroundColor: COLORS.light.accentPrimary, borderRadius: BORDER_RADIUS.md, paddingVertical: SPACING.md, alignItems: 'center' },
  signUpText: { color: '#FFFFFF', fontWeight: FONT_WEIGHTS.semibold },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: SPACING.xs },
  settingLabel: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textPrimary },
  settingHint: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary, marginBottom: SPACING.md },
  tabToggleRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.sm, gap: SPACING.md, borderTopWidth: 1, borderTopColor: COLORS.light.border },
  tabToggleIcon: { fontSize: 20, width: 28, textAlign: 'center' },
  alwaysOnText: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textMuted, fontStyle: 'italic' },
  linkRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: SPACING.md, borderTopWidth: 1, borderTopColor: COLORS.light.border },
  linkText: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textPrimary },
  linkArrow: { fontSize: FONT_SIZES.default.body, color: COLORS.light.textMuted },
  premiumCard: { backgroundColor: COLORS.light.accentPrimary + '10', borderRadius: BORDER_RADIUS.lg, padding: SPACING.xl, borderWidth: 1, borderColor: COLORS.light.accentPrimary + '30' },
  premiumTitle: { fontSize: FONT_SIZES.default.h3, fontWeight: FONT_WEIGHTS.semibold, color: COLORS.light.accentPrimary, marginBottom: SPACING.xs },
  premiumPrice: { fontSize: FONT_SIZES.default.h2, fontWeight: FONT_WEIGHTS.bold, color: COLORS.light.textPrimary, marginBottom: SPACING.sm },
  premiumDesc: { fontSize: FONT_SIZES.default.bodySmall, color: COLORS.light.textSecondary },
  aboutText: { fontSize: FONT_SIZES.default.caption, color: COLORS.light.textMuted, textAlign: 'center', marginBottom: SPACING.sm },
  versionText: { fontSize: FONT_SIZES.default.caption, color: COLORS.light.textMuted, textAlign: 'center' },
});
