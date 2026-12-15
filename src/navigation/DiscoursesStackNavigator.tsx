import React from 'react';

import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {DiscoursesScreen} from '../features/invitations/screens/DiscoursesScreen';
import {InvitationFormScreen} from '../features/invitations/screens/InvitationFormScreen';
import {InvitationPreviewScreen} from '../features/invitations/screens/InvitationPreviewScreen';

import {
  invitationFormOptions,
  invitationPreviewOptions,
  stackScreenOptions,
} from './screenOptions';

import type {DiscoursesStackParamList} from './navigation.types';

const Stack = createNativeStackNavigator<DiscoursesStackParamList>();

export function DiscoursesStackNavigator(): React.JSX.Element {
  return (
    <Stack.Navigator
      initialRouteName="Discourses"
      screenOptions={stackScreenOptions}>
      <Stack.Screen
        name="Discourses"
        component={DiscoursesScreen}
        options={{
          title: 'Discursos',
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="InvitationForm"
        component={InvitationFormScreen}
        options={invitationFormOptions}
      />

      <Stack.Screen
        name="InvitationPreview"
        component={InvitationPreviewScreen}
        options={invitationPreviewOptions}
      />
    </Stack.Navigator>
  );
}
