import { setAudioModeAsync } from 'expo-audio';
import * as Speech from 'expo-speech';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState, Platform } from 'react-native';

import { useSettings } from '@/context/SettingsContext';
import type { SpeechSpeed } from '@/data/types';
import { useI18n } from '@/i18n';

// Audio uses the phone's Thai text-to-speech voice instead of recordings (team decision, see DECISIONS.md).
const LANGUAGE = 'th-TH';
export const SPEECH_RATES: Record<SpeechSpeed, number> = { slow: 0.55, medium: 0.85, fast: 1.15 };

// The Slow button plays one phrase slower than the Settings speed, without changing the setting.
// If Settings is already slow, it goes slower still so the button always sounds different.
export const SLOW_ONCE_RATE = 0.55;
export const SLOWER_RATE = 0.4;
export const slowKey = (id: string) => `${id}:slow`;

export type ThaiVoiceStatus = 'unknown' | 'available' | 'missing';

interface SpeechValue {
  playingId: string | null;
  error: string | null;
  voiceStatus: ThaiVoiceStatus;
  toggle: (id: string, thai: string, slow?: boolean) => void;
  stop: () => void;
  clearError: () => void;
}

const SpeechContext = createContext<SpeechValue | null>(null);

export function SpeechProvider({ children }: { children: ReactNode }) {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [voiceStatus, setVoiceStatus] = useState<ThaiVoiceStatus>('unknown');
  const playingRef = useRef<string | null>(null);
  const { t } = useI18n();
  const voiceMissing = t(Platform.OS === 'ios' ? 'voiceMissingIos' : 'voiceMissingOther');
  const speed = useSettings().settings.speechSpeed;
  const rate = SPEECH_RATES[speed];

  const setPlaying = (id: string | null) => {
    playingRef.current = id;
    setPlayingId(id);
  };

  // Speech only starts when the user taps, so it may play even when the iPhone silent switch is on.
  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
  }, []);

  // Check once whether the phone has a Thai voice.
  useEffect(() => {
    Speech.getAvailableVoicesAsync()
      .then((voices) => {
        const hasThai = voices.some((v) => v.language?.toLowerCase().startsWith('th'));
        setVoiceStatus(hasThai ? 'available' : 'missing');
      })
      .catch(() => setVoiceStatus('unknown'));
  }, []);

  const stop = useCallback(() => {
    if (playingRef.current !== null) setPlaying(null);
    void Speech.stop();
  }, []);

  // Stop speech when the app goes to the background (NFR-03).
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') stop();
    });
    return () => sub.remove();
  }, [stop]);

  const toggle = useCallback(
    (id: string, thai: string, slow = false) => {
      // Normal play uses the id as key, slow play uses id:slow, so each button shows its own state.
      const key = slow ? slowKey(id) : id;
      // Tapping the playing phrase stops it. Starting a new one stops the old one first (FR-05).
      if (playingRef.current === key) {
        stop();
        return;
      }
      void Speech.stop();
      if (voiceStatus === 'missing') {
        setPlaying(null);
        setError(voiceMissing);
        return;
      }
      setError(null);
      setPlaying(key);
      const finish = () => {
        if (playingRef.current === key) setPlaying(null);
      };
      try {
        Speech.speak(thai, {
          language: LANGUAGE,
          rate: slow ? (speed === 'slow' ? SLOWER_RATE : SLOW_ONCE_RATE) : rate,
          onDone: finish,
          onStopped: finish,
          onError: () => {
            finish();
            setError(voiceMissing);
          },
        });
      } catch {
        finish();
        setError(voiceMissing);
      }
    },
    [stop, voiceStatus, rate, speed, voiceMissing],
  );

  const value = useMemo<SpeechValue>(
    () => ({ playingId, error, voiceStatus, toggle, stop, clearError: () => setError(null) }),
    [playingId, error, voiceStatus, toggle, stop],
  );

  return <SpeechContext.Provider value={value}>{children}</SpeechContext.Provider>;
}

export function useSpeech(): SpeechValue {
  const ctx = useContext(SpeechContext);
  if (!ctx) throw new Error('useSpeech must be used inside SpeechProvider');
  return ctx;
}
