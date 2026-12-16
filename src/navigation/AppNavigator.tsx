import React, {useMemo} from 'react';

import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type Theme,
} from '@react-navigation/native';

import {BottomTabNavigator} from './BottomTabNavigator';
import {useAppTheme} from '../theme';

export function AppNavigator(): React.JSX.Element {
  const {dark, colors} = useAppTheme();

  // Encabezados y fondos de navegación con los colores de la app.
  const navigationTheme = useMemo<Theme>(() => {
    const base = dark ? DarkTheme : DefaultTheme;

    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.background,
        text: colors.onSurface,
        border: colors.outlineVariant,
        notification: colors.error,
      },
    };
  }, [dark, colors]);

  return (
    <NavigationContainer theme={navigationTheme}>
      <BottomTabNavigator />
    </NavigationContainer>
  );
}
