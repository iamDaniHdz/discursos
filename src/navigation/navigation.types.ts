import type {NavigatorScreenParams} from '@react-navigation/native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';


export type HomeStackParamList = {
  Home: undefined;
};

export type DiscoursesStackParamList = {
  Discourses: undefined;

  InvitationForm:
    | {
        /** Si se recibe, el formulario edita esa invitación. */
        invitationId?: string;
      }
    | undefined;

  InvitationPreview: {
    invitationId: string;
  };
};

export type SettingsStackParamList = {
  Home: undefined;
};

export type BottomTabParamList = {
  HomeStack: NavigatorScreenParams<HomeStackParamList>;

  DiscoursesStack: NavigatorScreenParams<DiscoursesStackParamList>;

  SettingsStack: NavigatorScreenParams<SettingsStackParamList>;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends BottomTabParamList {}
  }
}

// Home

export type HomeScreenProps =
  NativeStackScreenProps<HomeStackParamList, 'Home'>;

// Discursos

export type DiscoursesScreenProps =
  NativeStackScreenProps<
    DiscoursesStackParamList,
    'Discourses'
  >;

export type InvitationFormScreenProps =
  NativeStackScreenProps<
    DiscoursesStackParamList,
    'InvitationForm'
  >;

export type InvitationPreviewScreenProps =
  NativeStackScreenProps<
    DiscoursesStackParamList,
    'InvitationPreview'
  >;