import React from 'react';

import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {SettingsScreen} from '../features/settings/screens/SettingsScreen';
import {CongregationSettingsScreen} from '../features/settings/screens/CongregationSettingsScreen';
import {MessageSettingsScreen} from '../features/settings/screens/MessageSettingsScreen';
import {AboutScreen} from '../features/settings/screens/AboutScreen';
import {DirectoryScreen} from '../features/directory/screens/DirectoryScreen';
import {SpeakerFormScreen} from '../features/directory/screens/SpeakerFormScreen';
import {GroupFormScreen} from '../features/directory/screens/GroupFormScreen';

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

      <Stack.Screen
        name="Directory"
        component={DirectoryScreen}
        options={detailScreenOptions('Directorio')}
      />

      <Stack.Screen
        name="SpeakerForm"
        component={SpeakerFormScreen}
        options={({route}) =>
          detailScreenOptions(
            route.params?.speakerId ? 'Editar orador' : 'Nuevo orador',
          )
        }
      />

      <Stack.Screen
        name="GroupForm"
        component={GroupFormScreen}
        options={({route}) =>
          detailScreenOptions(
            route.params?.groupId ? 'Editar congregación' : 'Nueva congregación',
          )
        }
      />
    </Stack.Navigator>
  );
}
