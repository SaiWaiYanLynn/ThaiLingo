import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { I18nManager, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ConnectedPhraseRow } from '@/components/ConnectedPhraseRow';
import { EmptyState } from '@/components/EmptyState';
import { ErrorNote } from '@/components/ErrorNote';
import { Icon } from '@/components/Icon';
import { emergencyNumbers, getPhrasesByTopic, getSubtopics, getTopic } from '@/data/content';
import { useScreenSpeech } from '@/hooks/useScreenSpeech';
import { useI18n } from '@/i18n';
import { minTarget, radius, spacing } from '@/theme/tokens';
import { createStyles } from '@/theme/useTheme';

// FR-03 topic phrase list, FR-12 emergency numbers.
export default function TopicScreen() {
  const { styles, colors } = useStyles();
  const { t, topicName } = useI18n();
  const { id } = useLocalSearchParams<{ id: string }>();
  const topic = getTopic(id);
  const router = useRouter();
  const { error } = useScreenSpeech();

  if (!topic) return <EmptyState icon="questionmark.circle" message={t('topicNotFound')} />;
  const subtopics = getSubtopics(topic.id);
  const phrases = getPhrasesByTopic(topic.id);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: topicName(topic) }} />
      {topic.id === 'emergency' ? <EmergencyNumbers /> : null}
      <ErrorNote message={error} />
      {subtopics.map((s) => (
        <Pressable
          key={s.id}
          onPress={() => router.push({ pathname: '/topic/[id]', params: { id: s.id } })}
          accessibilityRole="button"
          accessibilityLabel={`${topicName(s)}, ${t('wordsCount', { n: getPhrasesByTopic(s.id).length })}`}
          style={({ pressed }) => [styles.subtopic, { opacity: pressed ? 0.85 : 1 }]}>
          <Text style={styles.subtopicName}>{topicName(s)}</Text>
          <Text style={styles.subtopicCount}>{getPhrasesByTopic(s.id).length}</Text>
          <Icon name={I18nManager.isRTL ? 'chevron.left' : 'chevron.right'} size={14} color={colors.textMuted} />
        </Pressable>
      ))}
      {phrases.map((p) => (
        <ConnectedPhraseRow key={p.id} phrase={p} />
      ))}
    </ScrollView>
  );
}

function EmergencyNumbers() {
  const { styles, colors } = useStyles();
  const { t } = useI18n();
  return (
    <View style={styles.emergency}>
      <Text style={styles.emergencyTitle}>{t('emergencyTitle')}</Text>
      {emergencyNumbers.map((e) => (
        <Pressable
          key={e.number}
          // Opens the dialer with the number filled in. It never calls automatically.
          onPress={() => Linking.openURL(`tel:${e.number}`).catch(() => {})}
          accessibilityRole="button"
          accessibilityLabel={`${t('call')} ${t(e.key)}, ${e.number}`}
          style={styles.numberRow}>
          <Icon name="phone.fill" size={18} color={colors.danger} />
          <Text style={styles.numberLabel}>{t(e.key)}</Text>
          <Text style={styles.number}>{e.number}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const useStyles = createStyles((colors) =>
  StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
  subtopic: {
    minHeight: minTarget + 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
  },
  subtopicName: { flex: 1, fontSize: 17, fontWeight: '600', color: colors.text },
  subtopicCount: { fontSize: 15, color: colors.textMuted },
  emergency: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.danger,
    padding: spacing.md,
    gap: spacing.xs,
  },
  emergencyTitle: { color: colors.danger, fontWeight: '700', fontSize: 15, marginBottom: spacing.xs },
  numberRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: minTarget },
  numberLabel: { flex: 1, fontSize: 16, color: colors.text },
  number: { fontSize: 20, fontWeight: '800', color: colors.danger },
}),
);
