import { useKeepAwake } from 'expo-keep-awake';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { ThaiText } from '@/components/ThaiText';
import { getPhrase } from '@/data/content';
import { useI18n } from '@/i18n';
import { minTarget, spacing } from '@/theme/tokens';
import { createStyles } from '@/theme/useTheme';
import { baseSizes } from '@/theme/typography';

// FR-07: full-screen Thai text for a local person to read. The screen stays awake while open.
export default function ShowToLocalScreen() {
  const { styles, colors } = useStyles();
  const { t, meaning } = useI18n();
  useKeepAwake();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const phrase = getPhrase(id);

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom + spacing.lg }]}>
      <StatusBar style="light" />
      <Pressable
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel={t('back')}
        style={styles.close}>
        <Icon name="xmark" size={18} color={colors.showText} />
        <Text style={styles.closeText}>{t('back')}</Text>
      </Pressable>
      <View style={styles.center}>
        {phrase ? (
          <ThaiText
            size={baseSizes.thaiShow}
            bold
            color={colors.showText}
            adjustsFontSizeToFit
            minimumFontScale={0.4}
            numberOfLines={3}
            style={styles.thai}>
            {phrase.thai}
          </ThaiText>
        ) : (
          <Text style={styles.english}>{t('phraseNotFound')}</Text>
        )}
      </View>
      {phrase ? <Text style={styles.english}>{meaning(phrase)}</Text> : null}
    </View>
  );
}

const useStyles = createStyles((colors) =>
  StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.showBackground, paddingHorizontal: spacing.xl },
  close: {
    alignSelf: 'flex-start',
    minHeight: minTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.showBorder,
    marginTop: spacing.sm,
  },
  closeText: { color: colors.showText, fontSize: 17, fontWeight: '600' },
  center: { flex: 1, justifyContent: 'center' },
  thai: { textAlign: 'center' },
  english: { color: colors.showMuted, fontSize: 18, textAlign: 'center' },
}),
);
