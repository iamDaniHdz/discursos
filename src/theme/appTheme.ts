import {
  MD3LightTheme,
  type MD3Theme,
} from 'react-native-paper';

export const appTheme: MD3Theme = {
  ...MD3LightTheme,

  roundness: 12,

  colors: {
    ...MD3LightTheme.colors,

    primary: '#345995',
    onPrimary: '#FFFFFF',
    primaryContainer: '#DCE8FF',
    onPrimaryContainer: '#1849DC',

    secondary: '#006D77',
    onSecondary: '#FFFFFF',
    // Fondo de elementos seleccionados (botones segmentados, chips, pestañas).
    secondaryContainer: '#DCE8FF',
    onSecondaryContainer: '#1D4ED8',

    tertiary: '#8A4F18',
    onTertiary: '#FFFFFF',

    background: '#F9F9FF',
    onBackground: '#1A1B20',

    surface: '#FFFFFF',
    onSurface: '#1A1B20',
    surfaceVariant: '#EDF1FD',
    onSurfaceVariant: '#5F6170',

    outline: '#757780',
    outlineVariant: '#D6DDEF',

    // Fondo y texto de los avisos (Snackbar).
    inverseSurface: '#1F2A3D',
    inverseOnSurface: '#F1F4FB',
    inversePrimary: '#A9C2F0',

    error: '#BA1A1A',
    onError: '#FFFFFF',

    /*
     * Material 3 tiñe las superficies elevadas (menús, diálogos,
     * buscador, tarjetas) con el color primario. Los valores por
     * defecto de Paper son morados; estos usan el azul de la app
     * (#345995) con la misma intensidad: 5 %, 8 %, 11 %, 12 % y 14 %.
     */
    elevation: {
      level0: 'transparent',
      level1: 'rgb(245, 247, 250)',
      level2: 'rgb(239, 242, 247)',
      level3: 'rgb(233, 237, 243)',
      level4: 'rgb(231, 235, 242)',
      level5: 'rgb(227, 232, 240)',
    },
  },
};
