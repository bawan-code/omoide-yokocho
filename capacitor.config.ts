import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.bawan.mahmud.omoideyokocho',
  appName: 'Omoide Yokocho',
  webDir: 'www',
  plugins: {
    // Images: resources/splash.png and splash-dark.png (npm run assets)
    SplashScreen: {
      launchShowDuration: 1500,
      launchAutoHide: true,
      backgroundColor: '#15131F',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
    },
    // The toolbar is dark in light and dark mode, so the status bar icons are always light
    SystemBars: {
      style: 'DARK',
    },
    LocalNotifications: {
      iconColor: '#C8402E',
    },
  },
};

export default config;
