import React from 'react';

import {StyleSheet, Text, View} from 'react-native';

import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';

import {useTheme} from 'react-native-paper';

import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {HomeStackNavigator} from './HomeStackNavigator';
import {DiscoursesStackNavigator} from './DiscoursesStackNavigator';
import {AssignmentsStackNavigator} from './AssignmentsStackNavigator';
import {SettingsStackNavigator} from './SettingsStackNavigator';

import type {BottomTabParamList} from './navigation.types';

type IconName = React.ComponentProps<typeof MaterialDesignIcons>['name'];

const Tab = createBottomTabNavigator<BottomTabParamList>();

/** Icono relleno para la pestaña activa y de contorno para las demás. */
const TAB_ICONS: Record<
  keyof BottomTabParamList,
  {active: IconName; inactive: IconName}
> = {
  HomeStack: {active: 'home', inactive: 'home-outline'},
  DiscoursesStack: {
    active: 'book-open-variant',
    inactive: 'book-open-variant-outline',
  },
  AssignmentsStack: {
    active: 'account-multiple',
    inactive: 'account-multiple-outline',
  },
  SettingsStack: {active: 'cog', inactive: 'cog-outline'},
};

interface TabBarIconProps {
  focused: boolean;
  color: string;
}

/*
 * Crea el icono de cada pestaña fuera del render del navegador, con
 * un indicador tipo "píldora" detrás del icono activo (Material 3).
 */
const tabBarIconCache = new Map<
  string,
  (props: TabBarIconProps) => React.JSX.Element
>();

function createTabBarIcon(
  routeName: keyof BottomTabParamList,
  indicatorColor: string,
) {
  // Reutiliza el mismo componente para no recrearlo en cada render.
  const cacheKey = `${routeName}-${indicatorColor}`;
  const cached = tabBarIconCache.get(cacheKey);

  if (cached) {
    return cached;
  }

  const TabBarIcon = function TabBarIcon({
    focused,
    color,
  }: TabBarIconProps): React.JSX.Element {
    const icons = TAB_ICONS[routeName];

    return (
      <View
        style={[
          styles.iconIndicator,
          focused && {backgroundColor: indicatorColor},
        ]}>
        <MaterialDesignIcons
          name={focused ? icons.active : icons.inactive}
          color={color}
          size={22}
        />
      </View>
    );
  };

  tabBarIconCache.set(cacheKey, TabBarIcon);

  return TabBarIcon;
}

interface TabBarLabelProps {
  color: string;
  position: 'beside-icon' | 'below-icon';
  children: string;
}

/*
 * Etiqueta propia: la de React Navigation siempre se corta a una
 * línea. Debajo del icono puede ocupar hasta dos líneas.
 */
function renderTabBarLabel({
  color,
  position,
  children,
}: TabBarLabelProps): React.JSX.Element {
  const isBelowIcon = position === 'below-icon';

  return (
    <Text
      numberOfLines={isBelowIcon ? 2 : 1}
      style={[
        styles.tabBarLabel,
        isBelowIcon ? styles.tabBarLabelBelow : styles.tabBarLabelBeside,
        {color},
      ]}>
      {children}
    </Text>
  );
}

// Espacio para el icono y una etiqueta de hasta dos líneas.
const TAB_BAR_BASE_HEIGHT = 76;

export function BottomTabNavigator(): React.JSX.Element {
  const {colors} = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      initialRouteName="HomeStack"
      screenOptions={({route}) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.outline,
        // La altura suma el área de los botones de navegación del sistema.
        tabBarStyle: [
          styles.tabBar,
          {
            height: TAB_BAR_BASE_HEIGHT + insets.bottom,
            paddingBottom: insets.bottom,
            backgroundColor: colors.surface,
            borderTopColor: colors.outlineVariant,
          },
        ],
        tabBarLabel: renderTabBarLabel,
        tabBarItemStyle: styles.tabBarItem,
        tabBarIcon: createTabBarIcon(route.name, colors.secondaryContainer),
      })}>
      <Tab.Screen
        name="HomeStack"
        component={HomeStackNavigator}
        options={{
          title: 'Inicio',
        }}
      />

      <Tab.Screen
        name="AssignmentsStack"
        component={AssignmentsStackNavigator}
        options={{
          title: 'Asignaciones estudiantiles',
        }}
      />

      <Tab.Screen
        name="DiscoursesStack"
        component={DiscoursesStackNavigator}
        options={{
          title: 'Discursos públicos',
        }}
      />

      <Tab.Screen
        name="SettingsStack"
        component={SettingsStackNavigator}
        options={{
          title: 'Ajustes',
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    borderTopWidth: StyleSheet.hairlineWidth,
    elevation: 0,
    shadowOpacity: 0,
    paddingTop: 8,
  },

  tabBarItem: {
    paddingTop: 0,
    paddingBottom: 6,
  },

  tabBarLabel: {
    fontSize: 12,
    lineHeight: 14,
    fontWeight: '600',
  },

  tabBarLabelBelow: {
    marginTop: 4,
    textAlign: 'center',
  },

  tabBarLabelBeside: {
    marginStart: 12,
  },

  iconIndicator: {
    width: 56,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
