import {StyleSheet} from 'react-native';

import {useAppTheme, type AppColors} from './appTheme';

/**
 * Crea un hook con estilos que dependen de los colores del tema.
 * Los estilos se calculan una sola vez por tema (claro u oscuro).
 *
 *   const useStyles = makeStyles(colors => ({
 *     card: {backgroundColor: colors.surface},
 *   }));
 *
 *   const styles = useStyles();
 */
export function makeStyles<T extends StyleSheet.NamedStyles<T>>(
  factory: (colors: AppColors) => T,
): () => T {
  const cache = new WeakMap<AppColors, T>();

  return function useStyles(): T {
    const {colors} = useAppTheme();
    let styles = cache.get(colors);

    if (!styles) {
      styles = StyleSheet.create(factory(colors));
      cache.set(colors, styles);
    }

    return styles;
  };
}

/** Colores de los botones segmentados (opción elegida en azul claro). */
export function useSegmentedButtonsTheme(): {colors: Partial<AppColors>} {
  const {colors} = useAppTheme();

  return {
    colors: {
      outline: colors.outlineVariant,
      secondaryContainer: colors.primarySoft,
      onSecondaryContainer: colors.onSecondaryContainer,
    },
  };
}
