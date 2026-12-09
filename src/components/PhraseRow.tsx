import { Pressable, StyleSheet, Text, View } from 'react-native';

import { HeartButton } from '@/components/HeartButton';
import { PlayButton } from '@/components/PlayButton';
import { ThaiText } from '@/components/ThaiText';
import type { Phrase } from '@/data/types';
import { useI18n } from '@/i18n';
import { radius, spacing } from '@/theme/tokens';
import { createStyles } from '@/theme/useTheme';
import type { SizeKey } from '@/theme/typography';

interface Props {
  phrase: Phrase;
  sizes: Record<SizeKey, number>;
  showRomanization: boolean;
  playing: boolean;
  favorite: boolean;
  onOpen: () => void;
  onPlay: () => void;
  onToggleFavorite: () => void;
}

// Three separate tap areas: text opens detail, play plays audio, heart toggles favorite (spec 8.5).
export function PhraseRow({ phrase, sizes, showRomanization, playing, favorite, onOpen, onPlay, onToggleFavorite }: Props) {
  const { styles } = useStyles();
  const { t, meaning } = useI18n();
  const text = meaning(phrase);
  return (
    <View style={styles.row}>
      <PlayButton playing={playing} onPress={onPlay} label={text} />
      <Pressable
        onPress={onOpen}
        style={styles.text}
        accessibilityRole="button"
        accessibilityHint={t('openDetails')}
        testID={`phrase-open-${phrase.id}`}>
        <Text style={[styles.english, { fontSize: sizes.english }]}>{text}</Text>
        <ThaiText size={sizes.thaiCard}>{phrase.thai}</ThaiText>
        {showRomanization ? (
          <Text testID="romanization" style={[styles.roman, { fontSize: sizes.romanization }]}>
            {phrase.romanization}
          </Text>
        ) : null}
      </Pressable>
      <HeartButton active={favorite} onPress={onToggleFavorite} label={text} />
    </View>
  );
}

const useStyles = createStyles((colors) =>
  StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
  },
  text: { flex: 1, paddingVertical: spacing.xs },
  english: { color: colors.text, fontWeight: '600' },
  roman: { color: colors.textMuted, fontStyle: 'italic' },
}),
);
