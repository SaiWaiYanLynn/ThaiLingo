import { Pressable, StyleSheet, Text } from 'react-native';

import { useI18n } from '@/i18n';
import { minTarget, radius, spacing } from '@/theme/tokens';
import { createStyles } from '@/theme/useTheme';

interface Props {
  playing: boolean;
  onPress: () => void;
  label: string; // the English meaning, for the accessibility label
}

// Plays one phrase slowly, one time. It does not change the speed in Settings.
export function SlowButton({ playing, onPress, label }: Props) {
  const { styles } = useStyles();
  const { t } = useI18n();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${t(playing ? 'stopAudio' : 'playSlow')}: ${label}`}
      hitSlop={6}
      style={({ pressed }) => [styles.button, playing && styles.active, { opacity: pressed ? 0.8 : 1 }]}>
      <Text style={[styles.text, playing && styles.textActive]}>{t('slow')}</Text>
    </Pressable>
  );
}

const useStyles = createStyles((colors) =>
  StyleSheet.create({
    button: {
      minHeight: 36,
      minWidth: minTarget,
      paddingHorizontal: spacing.md,
      borderRadius: radius.round,
      borderWidth: 1,
      borderColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    active: { backgroundColor: colors.primary },
    text: { color: colors.primary, fontSize: 14, fontWeight: '700' },
    textActive: { color: colors.onPrimary },
  }),
);
