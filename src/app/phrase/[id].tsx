import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '@/components/EmptyState';
import { ErrorNote } from '@/components/ErrorNote';
import { HeartButton } from '@/components/HeartButton';
import { Icon } from '@/components/Icon';
import { PlayButton } from '@/components/PlayButton';
import { SlowButton } from '@/components/SlowButton';
import { ThaiText } from '@/components/ThaiText';
import { useFavorites } from '@/context/FavoritesContext';
import { useSettings } from '@/context/SettingsContext';
import { slowKey } from '@/context/SpeechContext';
import { getPhrase, getTopic } from '@/data/content';
import { useScreenSpeech } from '@/hooks/useScreenSpeech';
import { useTextSizes } from '@/hooks/useTextSizes';
import { useI18n } from '@/i18n';
import { minTarget, radius, spacing } from '@/theme/tokens';
import { createStyles } from '@/theme/useTheme';

// FR-06 phrase detail.
export default function PhraseDetailScreen() {
  const { styles, colors } = useStyles();
  const { t, meaning, topicName, language } = useI18n();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const phrase = getPhrase(id);
  const sizes = useTextSizes();
  const { settings } = useSettings();
  const { isFavorite, toggle } = useFavorites();
  const { playingId, toggle: togglePlay, error } = useScreenSpeech();

  if (!phrase) return <EmptyState icon="questionmark.circle" message={t('phraseNotFound')} />;
  const text = meaning(phrase);
  const topic = getTopic(phrase.topicId);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: topic ? topicName(topic) : '' }} />
      <View style={styles.card}>
        <Text style={[styles.english, { fontSize: sizes.english + 2 }]}>{text}</Text>
        <ThaiText size={sizes.thaiDetail} bold style={styles.center}>
          {phrase.thai}
        </ThaiText>
        {settings.showRomanization ? (
          <Text style={[styles.roman, { fontSize: sizes.romanization + 2 }]}>{phrase.romanization}</Text>
        ) : null}
        {/* The word-by-word line is in English, so it is shown to English readers only. */}
        {phrase.literal && language === 'en' ? (
          <View style={styles.literalBox}>
            <Text style={styles.literalLabel}>{t('wordByWord')}</Text>
            <Text style={[styles.literal, { fontSize: sizes.romanization + 2 }]}>{phrase.literal}</Text>
          </View>
        ) : null}
        <View style={styles.actions}>
          <PlayButton large playing={playingId === phrase.id} onPress={() => togglePlay(phrase.id, phrase.thai)} label={text} />
          <SlowButton playing={playingId === slowKey(phrase.id)} onPress={() => togglePlay(phrase.id, phrase.thai, true)} label={text} />
          <HeartButton active={isFavorite(phrase.id)} onPress={() => toggle(phrase.id)} label={text} />
        </View>
      </View>
      <ErrorNote message={error} />
      <Pressable
        onPress={() => router.push({ pathname: '/show/[id]', params: { id: phrase.id } })}
        accessibilityRole="button"
        accessibilityHint={t('showHint')}
        style={({ pressed }) => [styles.show, { opacity: pressed ? 0.85 : 1 }]}>
        <Icon name="person.wave.2.fill" size={22} color={colors.onPrimary} />
        <Text style={styles.showText}>{t('showToLocal')}</Text>
      </Pressable>
      <Pressable
        onPress={() => router.push({ pathname: '/feedback/[id]', params: { id: phrase.id } })}
        accessibilityRole="button"
        accessibilityHint={t('report')}
        style={styles.report}>
        <Text style={styles.reportText}>{t('report')}</Text>
      </Pressable>
    </ScrollView>
  );
}

const useStyles = createStyles((colors) =>
  StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
  },
  center: { textAlign: 'center' },
  english: { color: colors.text, fontWeight: '600', textAlign: 'center' },
  roman: { color: colors.textMuted, fontStyle: 'italic', textAlign: 'center' },
  literalBox: { alignItems: 'center', gap: 2, marginTop: spacing.sm },
  literalLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  literal: { color: colors.text, textAlign: 'center' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.xl, marginTop: spacing.sm },
  show: {
    minHeight: minTarget + 8,
    borderRadius: radius.round,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  report: { minHeight: minTarget, alignItems: 'center', justifyContent: 'center' },
  reportText: { color: colors.textMuted, fontSize: 15, textDecorationLine: 'underline' },
  showText: { color: colors.onPrimary, fontSize: 18, fontWeight: '700' },
}),
);
