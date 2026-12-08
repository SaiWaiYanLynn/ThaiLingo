import { NotoSansThai_400Regular, NotoSansThai_700Bold, useFonts } from '@expo-google-fonts/noto-sans-thai';
import { DarkTheme, DefaultTheme, LocaleProvider, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState, type ReactNode } from 'react';
import { I18nManager, useColorScheme } from 'react-native';

import { FavoritesProvider, useFavorites } from '@/context/FavoritesContext';
import { SettingsProvider, useSettings } from '@/context/SettingsContext';
import { SpeechProvider } from '@/context/SpeechContext';
import { loadSavedContent, syncContent } from '@/services/contentSync';
import { useI18n } from '@/i18n';
import { useColors } from '@/theme/useTheme';

SplashScreen.preventAutoHideAsync().catch(() => {});

function RootNavigator() {
  const colors = useColors();
  const { t } = useI18n();
  const dark = useColorScheme() === 'dark';
  const base = dark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: { ...base.colors, primary: colors.primary, background: colors.background, card: colors.surface, text: colors.text, border: colors.border },
  };
  const [fontsLoaded, fontError] = useFonts({ NotoSansThai_400Regular, NotoSansThai_700Bold });
  const { loaded: settingsLoaded, onboarded } = useSettings();
  const { loaded: favoritesLoaded } = useFavorites();
  // Show nothing until fonts and saved data are ready. A font error falls back to the system font.
  const ready = (fontsLoaded || !!fontError) && settingsLoaded && favoritesLoaded;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  if (!ready) return null;

  return (
    <LocaleProvider direction={I18nManager.isRTL ? 'rtl' : 'ltr'}>
      <ThemeProvider value={navigationTheme}>
        <StatusBar style={dark ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerTintColor: colors.primary,
            headerStyle: { backgroundColor: colors.background },
            headerShadowVisible: false,
            headerBackButtonDisplayMode: 'minimal',
            contentStyle: { backgroundColor: colors.background },
          }}>
          <Stack.Protected guard={onboarded}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="topic/[id]" options={{ title: '' }} />
            <Stack.Screen name="phrase/[id]" options={{ title: '' }} />
            <Stack.Screen name="feedback/[id]" options={{ title: t('reportTitle') }} />
            <Stack.Screen
              name="show/[id]"
              options={{ presentation: 'fullScreenModal', headerShown: false, animation: 'fade' }}
            />
          </Stack.Protected>
          <Stack.Protected guard={!onboarded}>
            <Stack.Screen name="onboarding" options={{ headerShown: false }} />
          </Stack.Protected>
        </Stack>
      </ThemeProvider>
    </LocaleProvider>
  );
}

// Loads the saved content before anything reads it, then looks for a newer version.
// Favorites must load after this, or a favorite that exists only in the downloaded content would be dropped.
function ContentGate({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    loadSavedContent().finally(() => {
      setReady(true);
      void syncContent();
    });
  }, []);
  return ready ? children : null;
}

export default function RootLayout() {
  return (
    <ContentGate>
      <SettingsProvider>
        <FavoritesProvider>
          <SpeechProvider>
            <RootNavigator />
          </SpeechProvider>
        </FavoritesProvider>
      </SettingsProvider>
    </ContentGate>
  );
}
