import Constants, { ExecutionEnvironment } from 'expo-constants';
import { I18nManager } from 'react-native';

import { isRtlLanguage, setLayoutDirection } from '@/utils/rtl';

describe('layout direction', () => {
  const allow = jest.spyOn(I18nManager, 'allowRTL').mockImplementation(() => {});
  const force = jest.spyOn(I18nManager, 'forceRTL').mockImplementation(() => {});
  const environment = (value: ExecutionEnvironment) => {
    Object.defineProperty(Constants, 'executionEnvironment', { value, configurable: true });
  };

  it('is right to left for Arabic only', () => {
    expect(['en', 'zh', 'ar', 'my'].map((l) => isRtlLanguage(l as 'en'))).toEqual([false, false, true, false]);
  });

  it('asks for a restart when a built app changes direction', () => {
    environment(ExecutionEnvironment.Standalone);
    expect(setLayoutDirection('ar')).toBe(true);
    expect(allow).toHaveBeenLastCalledWith(true);
    expect(force).toHaveBeenLastCalledWith(true);
    expect(setLayoutDirection('zh')).toBe(false);
  });

  it('never restarts inside Expo Go', () => {
    environment(ExecutionEnvironment.StoreClient);
    expect(setLayoutDirection('ar')).toBe(false);
  });
});
