import {
  MD3DarkTheme,
  MD3LightTheme,
  useTheme,
  type MD3Theme,
} from 'react-native-paper';

/**
 * Colores propios de la app, además de los de Material 3.
 * Cada pantalla los toma del tema para adaptarse al modo oscuro.
 */
export interface AppExtraColors {
  /** Azul intenso para textos e iconos destacados (ej. fechas). */
  accent: string;
  /** Fondo de etiquetas con texto `accent` (ej. día del mes). */
  accentContainer: string;
  /** Fondo azul claro de iconos y elementos seleccionados. */
  primarySoft: string;
  /** Fondo azul muy claro de avisos, chips y botones secundarios. */
  primarySofter: string;
  /** Texto de etiquetas pequeñas (ej. "FECHA", "Hora"). */
  textLabel: string;
  placeholder: string;
  /** Borde de campos y selectores. */
  fieldBorder: string;
  /** Borde de listas de sugerencias y burbujas. */
  borderSubtle: string;
  /** Separador entre filas de una lista. */
  divider: string;
  /** Fondo semitransparente detrás del menú de acciones (FAB). */
  backdrop: string;
  /** Tarjetas destacadas en azul intenso (accesos rápidos de Inicio). */
  hero: string;
  onHero: string;
  /** Estado "Pendiente" (ámbar). */
  warning: string;
  warningContainer: string;
  /** Estado "Confirmada" (verde). */
  success: string;
  successContainer: string;
}

export type AppColors = MD3Theme['colors'] & AppExtraColors;

export type AppTheme = Omit<MD3Theme, 'colors'> & {colors: AppColors};

export const lightTheme: AppTheme = {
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

    accent: '#1849DC',
    accentContainer: '#DAE2FB',
    primarySoft: '#DCE8FF',
    primarySofter: '#EDF1FD',
    textLabel: '#7A7A9D',
    placeholder: '#97A4AF',
    fieldBorder: '#C9CCD6',
    borderSubtle: '#E5E9F7',
    divider: '#F2F4FA',
    backdrop: 'rgba(249, 249, 255, 0.85)',
    hero: '#345995',
    onHero: '#FFFFFF',
    warning: '#8A5A00',
    warningContainer: '#FFF1D6',
    success: '#1E7B4F',
    successContainer: '#DDF3E6',
  },
};

/*
 * Modo oscuro con la misma familia de azules: fondos azul marino muy
 * oscuros y el azul de la app aclarado para que se lea bien sobre ellos.
 */
export const darkTheme: AppTheme = {
  ...MD3DarkTheme,

  roundness: 12,

  colors: {
    ...MD3DarkTheme.colors,

    primary: '#ADC6FF',
    onPrimary: '#0B2E66',
    primaryContainer: '#234682',
    onPrimaryContainer: '#D8E2FF',

    secondary: '#82D3DD',
    onSecondary: '#00363C',
    secondaryContainer: '#2B4170',
    onSecondaryContainer: '#D8E2FF',

    tertiary: '#FFB77C',
    onTertiary: '#4C2700',

    background: '#10141B',
    onBackground: '#E2E5EE',

    surface: '#191E27',
    onSurface: '#E2E5EE',
    surfaceVariant: '#1C2534',
    onSurfaceVariant: '#B4BAC8',

    outline: '#8D93A1',
    outlineVariant: '#323A4B',

    inverseSurface: '#E2E6F0',
    inverseOnSurface: '#1E2633',
    inversePrimary: '#345995',

    error: '#FFB4AB',
    onError: '#690005',
    errorContainer: '#5C1A1A',
    onErrorContainer: '#FFDAD6',

    elevation: {
      level0: 'transparent',
      level1: '#1A1F28',
      level2: '#1E2430',
      level3: '#222936',
      level4: '#232B38',
      level5: '#262F3D',
    },

    accent: '#8FB2FF',
    accentContainer: '#25375A',
    primarySoft: '#24365A',
    primarySofter: '#1C2534',
    textLabel: '#9298AF',
    placeholder: '#6D7588',
    fieldBorder: '#3A4457',
    borderSubtle: '#2A3242',
    divider: '#232A38',
    backdrop: 'rgba(16, 20, 27, 0.85)',
    hero: '#2B4A80',
    onHero: '#F1F5FF',
    warning: '#F2C46D',
    warningContainer: '#3D2F12',
    success: '#7FD6A4',
    successContainer: '#1D3B2B',
  },
};

/** Igual que `useTheme` de Paper, con los colores propios de la app. */
export function useAppTheme(): AppTheme {
  return useTheme<AppTheme>();
}
