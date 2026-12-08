import { StyleSheet, Text, View } from 'react-native';

import { radius, spacing } from '@/theme/tokens';
import { createStyles } from '@/theme/useTheme';

export function ErrorNote({ message }: { message: string | null }) {
  const { styles } = useStyles();
  if (!message) return null;
  return (
    <View style={styles.box} accessibilityRole="alert">
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const useStyles = createStyles((colors) =>
  StyleSheet.create({
  box: {
    backgroundColor: colors.dangerSurface,
    borderRadius: radius.card,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.danger,
  },
  text: { color: colors.danger, fontSize: 14 },
}),
);
