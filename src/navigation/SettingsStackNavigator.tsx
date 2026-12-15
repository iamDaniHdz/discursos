import React from 'react';

import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {SettingsScreen} from '../features/settings/screens/SettingsScreen';
import {CongregationSettingsScreen} from '../features/settings/screens/CongregationSettingsScreen';
import {MessageSettingsScreen} from '../features/settings/screens/MessageSettingsScreen';
import {AboutScreen} from '../features/settings/screens/AboutScreen';

import {detailScreenOptions, stackScreenOptions} from './screenOptions';

import type {SettingsStackParamList} from './navigation.types';

const Stack = createNativeStackNavigator<SettingsStackParamList>();

export function SettingsStackNavigator(): React.JSX.Element {
  return (
    <Stack.Navigator
      initialRouteName="Settings"
      screenOptions={stackScreenOptions}>
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{title: 'Ajustes', headerShown: false}}
      />

      <Stack.Screen
        name="CongregationSettings"
        component={CongregationSettingsScreen}
        options={detailScreenOptions('Mi congregación')}
      />

      <Stack.Screen
        name="MessageSettings"
        component={MessageSettingsScreen}
        options={detailScreenOptions('Mensajes para compartir')}
      />

      <Stack.Screen
        name="About"
        component={AboutScreen}
        options={detailScreenOptions('Acerca de')}
      />
    </Stack.Navigator>
  );
}
