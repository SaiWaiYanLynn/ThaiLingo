// Arabic reads right to left, so the whole layout is mirrored for it.
// React Native applies a new direction only after the app restarts.
import { reloadAppAsync } from 'expo';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { I18nManager, Platform } from 'react-native';

import type { Language } from '@/data/types';

export const isRtlLanguage = (language: Language): boolean => language === 'ar';

// Saves the direction for the next start. Returns true when a restart will change what is on screen.
export function setLayoutDirection(language: Language): boolean {
  if (Platform.OS === 'web') return false;
  const rtl = isRtlLanguage(language);
  I18nManager.allowRTL(rtl);
  I18nManager.forceRTL(rtl);
  // Expo Go resets the direction, so restarting there would not help.
  return I18nManager.isRTL !== rtl && Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;
}

export function restartApp(): void {
  reloadAppAsync('Layout direction changed').catch(() => {});
}
