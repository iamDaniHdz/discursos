import {Appearance, NativeModules} from 'react-native';

interface ThemeModeModule {
  setDarkMode: (darkMode: boolean) => void;
}

/** Módulo nativo propio (android/.../ThemeModeModule.kt). */
const ThemeMode = NativeModules.ThemeMode as ThemeModeModule | undefined;

/**
 * Aplica a Android el modo elegido en Ajustes:
 * - ahora, para que los diálogos nativos (calendario, reloj) lo usen;
 * - y lo guarda, para que la pantalla de inicio salga en ese modo
 *   la próxima vez que se abra la app.
 */
export function applyNativeColorScheme(isDark: boolean): void {
  Appearance.setColorScheme(isDark ? 'dark' : 'light');
  ThemeMode?.setDarkMode(isDark);
}
