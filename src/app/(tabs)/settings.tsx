import Constants from 'expo-constants';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenTitle } from '@/components/ScreenTitle';
import { useFavorites } from '@/context/FavoritesContext';
import { useSettings } from '@/context/SettingsContext';
import { useSpeech } from '@/context/SpeechContext';
import { getContentVersion } from '@/data/content';
import type { SpeechSpeed, TextSize, ThemeChoice } from '@/data/types';
import { LANGUAGES, useI18n, type UiKey } from '@/i18n';
import { minTarget, radius, spacing } from '@/theme/tokens';
import { createStyles } from '@/theme/useTheme';

const SIZES: { value: TextSize; label: UiKey }[] = [
  { value: 'small', label: 'small' },
  { value: 'normal', label: 'normal' },
  { value: 'large', label: 'large' },
];

const THEMES: { value: ThemeChoice; label: UiKey }[] = [
  { value: 'system', label: 'system' },
  { value: 'light', label: 'light' },
  { value: 'dark', label: 'dark' },
];

const SPEEDS: { value: SpeechSpeed; label: UiKey }[] = [
  { value: 'slow', label: 'slow' },
  { value: 'medium', label: 'medium' },
  { value: 'fast', label: 'fast' },
];

// FR-11: romanization, text size, reset favorites, About.
export default function SettingsScreen() {
  const { styles, colors } = useStyles();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const { settings, setShowRomanization, setTextSize, setTheme, setSpeechSpeed, setLanguage } = useSettings();
  const { ids, clear } = useFavorites();
  const { voiceStatus } = useSpeech();

  const labelled = <T extends string>(options: { value: T; label: UiKey }[]) =>
    options.map((o) => ({ value: o.value, label: t(o.label) }));
  const version = getContentVersion();

  const confirmReset = () =>
    Alert.alert(t('resetTitle'), t('resetBody'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('reset'), style: 'destructive', onPress: clear },
    ]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + 96 }]}>
      <ScreenTitle>{t('settings')}</ScreenTitle>

      <View style={styles.card}>
        <Text style={styles.label}>{t('language')}</Text>
        <Segmented options={LANGUAGES} value={settings.language} onChange={setLanguage} />
      </View>

      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.label}>{t('showRomanization')}</Text>
          <Switch
            value={settings.showRomanization}
            onValueChange={setShowRomanization}
            trackColor={{ true: colors.primary, false: colors.border }}
            accessibilityLabel={t('showRomanization')}
          />
        </View>
        <View style={styles.divider} />
        <Text style={[styles.label, styles.padTop]}>{t('textSize')}</Text>
        <Segmented options={labelled(SIZES)} value={settings.textSize} onChange={setTextSize} />
        <View style={styles.divider} />
        <Text style={[styles.label, styles.padTop]}>{t('appearance')}</Text>
        <Segmented options={labelled(THEMES)} value={settings.theme} onChange={setTheme} />
        <View style={styles.divider} />
        <Text style={[styles.label, styles.padTop]}>{t('speechSpeed')}</Text>
        <Segmented options={labelled(SPEEDS)} value={settings.speechSpeed} onChange={setSpeechSpeed} />
      </View>

      <View style={styles.card}>
        <Pressable
          onPress={confirmReset}
          disabled={ids.length === 0}
          accessibilityRole="button"
          style={[styles.row, ids.length === 0 && styles.disabled]}>
          <Text style={[styles.label, { color: colors.danger }]}>{t('resetFavorites')}</Text>
          <Text style={styles.muted}>{t('saved', { n: ids.length })}</Text>
        </Pressable>
      </View>

      <Text style={styles.section}>{t('about')}</Text>
      <View style={styles.card}>
        <Text style={styles.about}>{t('version', { v: Constants.expoConfig?.version ?? '1.0.0' })}</Text>
        <Text style={styles.about}>
          {t('contentSource', { x: version === null ? t('builtIn') : t('onlineVersion', { n: version }) })}
        </Text>
        <Text style={styles.about}>{t('audioAbout')}</Text>
        {voiceStatus === 'missing' ? <Text style={styles.about}>{t('noThaiVoice')}</Text> : null}
        <Text style={styles.about}>{t('accuracy')}</Text>
        <Text style={styles.about}>{t('romanApprox')}</Text>
        <Text style={styles.about}>{t('madeBy')}</Text>
      </View>
    </ScrollView>
  );
}

function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const { styles } = useStyles();
  return (
    <View style={styles.segment} accessibilityRole="radiogroup">
      {options.map((o) => {
        const selected = value === o.value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            style={[styles.segmentItem, selected && styles.segmentSelected]}>
            <Text style={[styles.segmentText, selected && styles.segmentTextSelected]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = createStyles((colors) =>
  StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.lg, gap: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: minTarget },
  label: { fontSize: 16, color: colors.text, fontWeight: '500' },
  padTop: { paddingTop: spacing.xs },
  muted: { fontSize: 14, color: colors.textMuted },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  disabled: { opacity: 0.5 },
  segment: { flexDirection: 'row', backgroundColor: colors.background, borderRadius: radius.card, padding: 4, gap: 4 },
  segmentItem: { flex: 1, minHeight: minTarget - 4, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  segmentSelected: { backgroundColor: colors.primary },
  segmentText: { fontSize: 15, color: colors.text },
  segmentTextSelected: { color: colors.onPrimary, fontWeight: '700' },
  section: { fontSize: 13, color: colors.textMuted, fontWeight: '600', textTransform: 'uppercase', marginTop: spacing.sm },
  about: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
}),
);
