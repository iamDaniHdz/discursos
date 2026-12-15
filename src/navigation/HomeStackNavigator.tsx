import React from 'react';

import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {HomeScreen} from '../features/home/screens/HomeScreen';
import {InvitationFormScreen} from '../features/invitations/screens/InvitationFormScreen';
import {InvitationPreviewScreen} from '../features/invitations/screens/InvitationPreviewScreen';
import {AssignmentFormScreen} from '../features/assignments/screens/AssignmentFormScreen';
import {AssignmentPreviewScreen} from '../features/assignments/screens/AssignmentPreviewScreen';

import {
  assignmentFormOptions,
  assignmentPreviewOptions,
  invitationFormOptions,
  invitationPreviewOptions,
  stackScreenOptions,
} from './screenOptions';

import type {HomeStackParamList} from './navigation.types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

/*
 * Las pantallas de invitaciones y asignaciones también viven aquí:
 * al abrirlas desde el Inicio se quedan en esta pestaña y "atrás"
 * siempre regresa al Inicio.
 */
export function HomeStackNavigator(): React.JSX.Element {
  return (
    <Stack.Navigator initialRouteName="Home" screenOptions={stackScreenOptions}>
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{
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

      <Stack.Screen
        name="AssignmentForm"
        component={AssignmentFormScreen}
        options={assignmentFormOptions}
      />

      <Stack.Screen
        name="AssignmentPreview"
        component={AssignmentPreviewScreen}
        options={assignmentPreviewOptions}
      />
    </Stack.Navigator>
  );
}
