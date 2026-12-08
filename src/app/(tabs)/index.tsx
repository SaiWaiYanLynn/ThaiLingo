import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { ScreenTitle } from '@/components/ScreenTitle';
import { TopicCard } from '@/components/TopicCard';
import { useSettings } from '@/context/SettingsContext';
import { getPhrasesByTopic, getSubtopics, getTopics } from '@/data/content';
import { useTextSizes } from '@/hooks/useTextSizes';
import { useI18n } from '@/i18n';
import { spacing } from '@/theme/tokens';
import { createStyles } from '@/theme/useTheme';

// FR-02: topics in a two-column grid.
export default function HomeScreen() {
  const { styles, colors } = useStyles();
  const { t, topicName } = useI18n();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const sizes = useTextSizes();
  const { setTheme } = useSettings();
  const dark = useColorScheme() === 'dark';
  const topics = getTopics();
  const rows: (typeof topics)[] = [];
  for (let i = 0; i < topics.length; i += 2) rows.push(topics.slice(i, i + 2));

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + 96 }]}>
      <View style={styles.titleRow}>
        <ScreenTitle size={sizes.title + 8}>ThaiLingo</ScreenTitle>
        <Pressable
          onPress={() => setTheme(dark ? 'light' : 'dark')}
          accessibilityRole="button"
          accessibilityLabel={t(dark ? 'toLight' : 'toDark')}
          style={styles.themeButton}>
          <Icon name={dark ? 'sun.max.fill' : 'moon.fill'} size={22} color={colors.primary} />
        </Pressable>
      </View>
      <Text style={[styles.tagline, { fontSize: sizes.english }]}>{t('tagline')}</Text>
      <View style={styles.grid}>
        {rows.map((row) => (
          <View key={row[0].id} style={styles.row}>
            {row.map((topic) => {
              const subtopics = getSubtopics(topic.id).length;
              return (
                <TopicCard
                  key={topic.id}
                  topic={topic}
                  name={topicName(topic)}
                  countText={
                    subtopics > 0
                      ? t('topicsCount', { n: subtopics })
                      : t('phrasesCount', { n: getPhrasesByTopic(topic.id).length })
                  }
                  labelSize={sizes.label}
                  onPress={() => router.push({ pathname: '/topic/[id]', params: { id: topic.id } })}
                />
              );
            })}
            {row.length === 1 ? <View style={styles.filler} /> : null}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const useStyles = createStyles((colors) =>
  StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.lg },
  tagline: { color: colors.textMuted, marginBottom: spacing.xl },
  grid: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.md },
  filler: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  themeButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
}),
);
