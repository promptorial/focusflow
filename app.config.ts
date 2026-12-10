import { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'ADHD Tracker',
  slug: 'adhd-tracker',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  scheme: 'adhd-tracker',
  assetBundlePatterns: ['**/*'],
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.adhdtracker.app',
  },
  android: {
    adaptiveIcon: {
      backgroundColor: '#FAF8F5',
    },
    package: 'com.adhdtracker.app',
  },
  plugins: [
    'expo-router',
    'expo-sqlite',
    'expo-font',
    [
      'expo-notifications',
      {
        sounds: [],
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
});
