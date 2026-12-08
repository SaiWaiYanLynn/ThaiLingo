import { useColorScheme } from 'react-native';

import { darkColors, lightColors, type Colors } from './tokens';

// The Settings choice is applied with Appearance.setColorScheme, so useColorScheme already reflects it.
export function useColors(): Colors {
  return useColorScheme() === 'dark' ? darkColors : lightColors;
}

// Builds the light and dark styles once, and returns a hook that picks the active pair.
export function createStyles<T>(factory: (colors: Colors) => T) {
  const light = { colors: lightColors, styles: factory(lightColors) };
  const dark = { colors: darkColors, styles: factory(darkColors) };
  return function useStyles() {
    return useColorScheme() === 'dark' ? dark : light;
  };
}
