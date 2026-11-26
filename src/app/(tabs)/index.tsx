import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenTitle } from '@/components/ScreenTitle';
import { TopicCard } from '@/components/TopicCard';
import { getPhrasesByTopic, getSubtopics, getTopics } from '@/data/content';
import { useTextSizes } from '@/hooks/useTextSizes';
import { colors, spacing } from '@/theme/tokens';

// FR-02: topics in a two-column grid.
export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const sizes = useTextSizes();
  const topics = getTopics();
  const rows: (typeof topics)[] = [];
  for (let i = 0; i < topics.length; i += 2) rows.push(topics.slice(i, i + 2));

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + 96 }]}>
      <ScreenTitle size={sizes.title + 8}>ThaiLingo</ScreenTitle>
      <Text style={[styles.tagline, { fontSize: sizes.english }]}>Thai phrases and words for travelers.</Text>
      <View style={styles.grid}>
        {rows.map((row) => (
          <View key={row[0].id} style={styles.row}>
            {row.map((topic) => {
              const subtopics = getSubtopics(topic.id).length;
              return (
                <TopicCard
                  key={topic.id}
                  topic={topic}
                  count={subtopics > 0 ? subtopics : getPhrasesByTopic(topic.id).length}
                  countLabel={subtopics > 0 ? 'topics' : 'phrases'}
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

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.lg },
  tagline: { color: colors.textMuted, marginBottom: spacing.xl },
  grid: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.md },
  filler: { flex: 1 },
});
