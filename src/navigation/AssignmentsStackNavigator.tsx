import React from 'react';

import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {AssignmentsScreen} from '../features/assignments/screens/AssignmentsScreen';
import {AssignmentFormScreen} from '../features/assignments/screens/AssignmentFormScreen';
import {AssignmentPreviewScreen} from '../features/assignments/screens/AssignmentPreviewScreen';

import type {AssignmentsStackParamList} from './navigation.types';

const Stack = createNativeStackNavigator<AssignmentsStackParamList>();

export function AssignmentsStackNavigator(): React.JSX.Element {
  return (
    <Stack.Navigator
      initialRouteName="Assignments"
      screenOptions={{
        headerShadowVisible: false,
        animation: 'slide_from_right',
      }}>
      <Stack.Screen
        name="Assignments"
        component={AssignmentsScreen}
        options={{
          title: 'Asignaciones',
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="AssignmentForm"
        component={AssignmentFormScreen}
        options={({route}) => ({
          title: route.params?.assignmentId
            ? 'Editar asignación'
            : 'Nueva asignación',
          headerTitleAlign: 'center',
          headerStyle: {
            backgroundColor: '#F9F9FF',
          },
        })}
      />

      <Stack.Screen
        name="AssignmentPreview"
        component={AssignmentPreviewScreen}
        options={{
          title: 'Asignación',
          headerTitleAlign: 'center',
          headerStyle: {
            backgroundColor: '#F9F9FF',
          },
        }}
      />
    </Stack.Navigator>
  );
}
