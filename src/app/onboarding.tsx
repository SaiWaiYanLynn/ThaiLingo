import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { useSettings } from '@/context/SettingsContext';
import { LANGUAGES, useI18n } from '@/i18n';
import { minTarget, radius, spacing } from '@/theme/tokens';
import { createStyles } from '@/theme/useTheme';

const POINTS = [
  { icon: 'speaker.wave.2.fill', title: 'listen', text: 'listenText' },
  { icon: 'heart.fill', title: 'save', text: 'saveText' },
  { icon: 'person.wave.2.fill', title: 'show', text: 'showText' },
] as const;

// FR-01: shown on first launch only. Start and Skip both finish onboarding.
export default function OnboardingScreen() {
  const { styles, colors } = useStyles();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const { completeOnboarding, settings, setLanguage } = useSettings();

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.xxl, paddingBottom: insets.bottom + spacing.lg }]}>
      <Pressable onPress={completeOnboarding} accessibilityRole="button" style={styles.skip}>
        <Text style={styles.skipText}>{t('skip')}</Text>
      </Pressable>
      <View style={styles.body}>
        <Text style={styles.logo}>ThaiLingo</Text>
        <Text style={styles.tagline}>{t('tagline')}</Text>
        <View style={styles.languages} accessibilityRole="radiogroup">
          {LANGUAGES.map((l) => {
            const selected = settings.language === l.value;
            return (
              <Pressable
                key={l.value}
                onPress={() => setLanguage(l.value)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                style={[styles.language, selected && styles.languageSelected]}>
                <Text style={[styles.languageText, selected && styles.languageTextSelected]}>{l.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.points}>
          {POINTS.map((p) => (
            <View key={p.title} style={styles.point}>
              <View style={styles.pointIcon}>
                <Icon name={p.icon} size={22} color={colors.primary} />
              </View>
              <View style={styles.pointText}>
                <Text style={styles.pointTitle}>{t(p.title)}</Text>
                <Text style={styles.pointBody}>{t(p.text)}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
      <Pressable onPress={completeOnboarding} accessibilityRole="button" style={styles.start}>
        <Text style={styles.startText}>{t('start')}</Text>
      </Pressable>
    </View>
  );
}

const useStyles = createStyles((colors) =>
  StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.xl },
  skip: { position: 'absolute', right: spacing.lg, top: 56, minHeight: minTarget, minWidth: minTarget, justifyContent: 'center', alignItems: 'center', zIndex: 1 },
  skipText: { color: colors.primary, fontSize: 16, fontWeight: '600' },
  body: { flex: 1, justifyContent: 'center' },
  logo: { fontSize: 40, fontWeight: '800', color: colors.primary },
  tagline: { fontSize: 18, color: colors.textMuted, marginTop: spacing.xs, marginBottom: spacing.xxl },
  points: { gap: spacing.xl },
  point: { flexDirection: 'row', gap: spacing.lg, alignItems: 'center' },
  pointIcon: { width: 48, height: 48, borderRadius: radius.round, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  pointText: { flex: 1 },
  pointTitle: { fontSize: 17, fontWeight: '700', color: colors.text },
  pointBody: { fontSize: 15, color: colors.textMuted },
  start: { minHeight: minTarget + 8, borderRadius: radius.round, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  startText: { color: colors.onPrimary, fontSize: 18, fontWeight: '700' },
  languages: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.xl },
  language: {
    minHeight: minTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.round,
    borderWidth: 1,
    borderColor: colors.border,
  },
  languageSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  languageText: { color: colors.text, fontSize: 15 },
  languageTextSelected: { color: colors.onPrimary, fontWeight: '700' },
}),
);
