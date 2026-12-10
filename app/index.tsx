import { Redirect } from 'expo-router';
import { useSettingsStore } from '../src/stores/useSettingsStore';

export default function Index() {
  const onboardingComplete = useSettingsStore((s) => s.onboardingComplete);

  if (!onboardingComplete) {
    return <Redirect href="/onboarding/welcome" />;
  }

  return <Redirect href="/(tabs)/my-day" />;
}
