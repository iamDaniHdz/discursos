import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';


/*
 * El Inicio incluye las pantallas de invitaciones y asignaciones
 * (con los mismos nombres y parámetros que en sus pestañas) para que
 * al abrirlas desde ahí, "atrás" regrese al Inicio.
 */
export type HomeStackParamList = {
  Home: undefined;

  InvitationForm: DiscoursesStackParamList['InvitationForm'];
  InvitationPreview: DiscoursesStackParamList['InvitationPreview'];

  AssignmentForm: AssignmentsStackParamList['AssignmentForm'];
  AssignmentPreview: AssignmentsStackParamList['AssignmentPreview'];
};

export type DiscoursesStackParamList = {
  Discourses: undefined;

  InvitationForm:
    | {
        /** Si se recibe, el formulario edita esa invitación. */
        invitationId?: string;
        /** Si se recibe, el formulario crea una invitación nueva con sus datos. */
        duplicateFromId?: string;
      }
    | undefined;

  InvitationPreview: {
    invitationId: string;
  };
};

export type AssignmentsStackParamList = {
  Assignments: undefined;

  AssignmentForm:
    | {
        /** Si se recibe, el formulario edita esa asignación. */
        assignmentId?: string;
        /** Si se recibe, el formulario crea una asignación nueva con sus datos. */
        duplicateFromId?: string;
      }
    | undefined;

  AssignmentPreview: {
    assignmentId: string;
  };
};

export type SettingsStackParamList = {
  Settings: undefined;
  CongregationSettings: undefined;
  MessageSettings: undefined;
  About: undefined;

  Directory: undefined;
  /** Sin parámetros crea un orador; con `speakerId` lo edita. */
  SpeakerForm: {speakerId?: string} | undefined;
  /** Sin parámetros crea una congregación; con `groupId` la edita. */
  GroupForm: {groupId?: string} | undefined;
};

export type BottomTabParamList = {
  HomeStack: NavigatorScreenParams<HomeStackParamList>;

  DiscoursesStack: NavigatorScreenParams<DiscoursesStackParamList>;

  AssignmentsStack: NavigatorScreenParams<AssignmentsStackParamList>;

  SettingsStack: NavigatorScreenParams<SettingsStackParamList>;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends BottomTabParamList {}
  }
}

// Home

// El Inicio navega a pantallas de otras pestañas, por eso combina ambos tipos.
export type HomeScreenProps = CompositeScreenProps<
  NativeStackScreenProps<HomeStackParamList, 'Home'>,
  BottomTabScreenProps<BottomTabParamList>
>;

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

// Asignaciones

export type AssignmentsScreenProps =
  NativeStackScreenProps<
    AssignmentsStackParamList,
    'Assignments'
  >;

export type AssignmentFormScreenProps =
  NativeStackScreenProps<
    AssignmentsStackParamList,
    'AssignmentForm'
  >;

export type AssignmentPreviewScreenProps =
  NativeStackScreenProps<
    AssignmentsStackParamList,
    'AssignmentPreview'
  >;

// Ajustes

export type SettingsScreenProps = NativeStackScreenProps<
  SettingsStackParamList,
  'Settings'
>;

export type CongregationSettingsScreenProps = NativeStackScreenProps<
  SettingsStackParamList,
  'CongregationSettings'
>;

export type MessageSettingsScreenProps = NativeStackScreenProps<
  SettingsStackParamList,
  'MessageSettings'
>;

// Directorio

export type DirectoryScreenProps = NativeStackScreenProps<
  SettingsStackParamList,
  'Directory'
>;

export type SpeakerFormScreenProps = NativeStackScreenProps<
  SettingsStackParamList,
  'SpeakerForm'
>;

export type GroupFormScreenProps = NativeStackScreenProps<
  SettingsStackParamList,
  'GroupForm'
>;
