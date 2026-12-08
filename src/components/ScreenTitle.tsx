import { StyleSheet, Text } from 'react-native';

import { spacing } from '@/theme/tokens';
import { createStyles } from '@/theme/useTheme';

export function ScreenTitle({ children, size = 28 }: { children: string; size?: number }) {
  const { styles } = useStyles();
  return (
    <Text accessibilityRole="header" style={[styles.title, { fontSize: size }]}>
      {children}
    </Text>
  );
}

const useStyles = createStyles((colors) =>
  StyleSheet.create({
  title: { color: colors.text, fontWeight: '800', marginBottom: spacing.sm },
}),
);
