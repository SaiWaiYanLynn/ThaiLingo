import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { Appearance } from 'react-native';

import type { Language, Settings, SpeechSpeed, TextSize, ThemeChoice } from '@/data/types';
import { LANGUAGES, LanguageContext } from '@/i18n';
import { KEYS, readJSON, writeJSON } from '@/storage/storage';
import { restartApp, setLayoutDirection } from '@/utils/rtl';

export const DEFAULT_SETTINGS: Settings = {
  language: 'en',
  showRomanization: true,
  textSize: 'normal',
  theme: 'system',
  speechSpeed: 'medium',
};

const TEXT_SIZES: TextSize[] = ['small', 'normal', 'large'];
const THEMES: ThemeChoice[] = ['system', 'light', 'dark'];
const SPEEDS: SpeechSpeed[] = ['slow', 'medium', 'fast'];

export function isValidSettings(v: unknown): boolean {
  if (typeof v !== 'object' || v === null) return false;
  const s = v as Partial<Settings>;
  return (
    typeof s.showRomanization === 'boolean' &&
    TEXT_SIZES.includes(s.textSize as TextSize) &&
    // Settings saved by an older version have no theme or speed. They are still valid.
    (s.theme === undefined || THEMES.includes(s.theme)) &&
    (s.speechSpeed === undefined || SPEEDS.includes(s.speechSpeed)) &&
    (s.language === undefined || LANGUAGES.some((l) => l.value === s.language))
  );
}

interface SettingsValue {
  loaded: boolean;
  settings: Settings;
  onboarded: boolean;
  setShowRomanization: (value: boolean) => void;
  setTextSize: (value: TextSize) => void;
  setTheme: (value: ThemeChoice) => void;
  setSpeechSpeed: (value: SpeechSpeed) => void;
  setLanguage: (value: Language) => void;
  completeOnboarding: () => void;
}

const SettingsContext = createContext<SettingsValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [onboarded, setOnboarded] = useState(false);

  // Load asynchronously once. Corrupt or missing data falls back to defaults (FR-14).
  useEffect(() => {
    let active = true;
    Promise.all([
      readJSON<Settings>(KEYS.settings, DEFAULT_SETTINGS, isValidSettings),
      readJSON<boolean>(KEYS.onboarded, false, (v) => typeof v === 'boolean'),
    ]).then(([s, o]) => {
      if (!active) return;
      const saved = { ...DEFAULT_SETTINGS, ...s };
      // No restart here, so a direction that does not stick can never cause a restart loop.
      setLayoutDirection(saved.language);
      setSettings(saved);
      setOnboarded(o);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Applies the choice to the whole app, including native tabs, headers and the keyboard.
  useEffect(() => {
    Appearance.setColorScheme?.(settings.theme === 'system' ? 'unspecified' : settings.theme);
  }, [settings.theme]);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      void writeJSON(KEYS.settings, next);
      return next;
    });
  }, []);

  const value = useMemo<SettingsValue>(
    () => ({
      loaded,
      settings,
      onboarded,
      setShowRomanization: (showRomanization) => update({ showRomanization }),
      setTextSize: (textSize) => update({ textSize }),
      setTheme: (theme) => update({ theme }),
      setSpeechSpeed: (speechSpeed) => update({ speechSpeed }),
      setLanguage: (language) => {
        update({ language });
        // Restart only on the user's own choice, and only after the choice is saved.
        if (setLayoutDirection(language)) void writeJSON(KEYS.settings, { ...settings, language }).then(restartApp);
      },
      completeOnboarding: () => {
        setOnboarded(true);
        void writeJSON(KEYS.onboarded, true);
      },
    }),
    [loaded, settings, onboarded, update],
  );

  return (
    <SettingsContext.Provider value={value}>
      <LanguageContext.Provider value={settings.language}>{children}</LanguageContext.Provider>
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
