import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet } from 'react-native';

import { Icon } from '@/components/Icon';
import { useI18n } from '@/i18n';
import { minTarget } from '@/theme/tokens';
import { createStyles } from '@/theme/useTheme';

interface Props {
  active: boolean;
  onPress: () => void;
  label: string;
}

// The heart changes shape (outline to filled), not only colour (accessibility rule 8.6).
export function HeartButton({ active, onPress, label }: Props) {
  const { styles, colors } = useStyles();
  const { t } = useI18n();
  return (
    <Pressable
      onPress={() => {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        onPress();
      }}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={`${t(active ? 'removeFav' : 'addFav')}: ${label}`}
      hitSlop={4}
      style={({ pressed }) => [styles.button, { opacity: pressed ? 0.6 : 1 }]}>
      <Icon name={active ? 'heart.fill' : 'heart'} size={24} color={active ? colors.accent : colors.textMuted} />
    </Pressable>
  );
}

const useStyles = createStyles((colors) =>
  StyleSheet.create({
  button: { width: minTarget, height: minTarget, alignItems: 'center', justifyContent: 'center' },
}),
);
