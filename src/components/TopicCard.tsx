import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import type { Topic } from '@/data/types';
import { radius, spacing } from '@/theme/tokens';
import { createStyles } from '@/theme/useTheme';

interface Props {
  topic: Topic;
  name: string; // topic name in the user's language
  countText: string; // for example '5 phrases'
  labelSize: number;
  onPress: () => void;
}

export function TopicCard({ topic, name, countText, labelSize, onPress }: Props) {
  const { styles, colors } = useStyles();
  const danger = topic.id === 'emergency';
  const fg = danger ? colors.onPrimary : colors.primary;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${countText}`}
      style={({ pressed }) => [
        styles.card,
        danger && styles.danger,
        { opacity: pressed ? 0.85 : 1 },
      ]}>
      <View style={[styles.iconWrap, danger && styles.iconWrapDanger]}>
        {topic.icon ? <Icon name={topic.icon} size={28} color={fg} /> : null}
      </View>
      <Text style={[styles.name, { fontSize: labelSize + 3, color: danger ? colors.onPrimary : colors.text }]}>
        {name}
      </Text>
      <Text style={[styles.count, { fontSize: labelSize - 1, color: danger ? colors.onPrimary : colors.textMuted }]}>
        {countText}
      </Text>
    </Pressable>
  );
}

const useStyles = createStyles((colors) =>
  StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 140,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs,
    justifyContent: 'flex-end',
  },
  danger: { backgroundColor: colors.danger, borderColor: colors.danger },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: radius.round,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 'auto',
  },
  iconWrapDanger: { backgroundColor: 'rgba(255,255,255,0.18)' },
  name: { fontWeight: '700' },
  count: {},
}),
);
