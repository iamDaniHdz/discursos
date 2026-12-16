import type {
  AppSettings,
  MessageTemplateKey,
  WeekDay,
} from '../models/settings.types';

export const DEFAULT_MESSAGES: AppSettings['messages'] = {
  invitation:
    'Buen día hno. *{orador}*, le comparto su asignación de Discurso Público para discursar en la Congregación *{congregacion}*. Saludos cordiales.',
  assignment:
    'Buen día hno(a) *{nombre}*, le compartimos su asignación para la intervención *{intervencion}* para el {fecha} en la Sala {sala}. Saludos cordiales.',
  assignmentHelper:
    'Buen día hno(a) *{nombre}*, le compartimos su asignación como ayudante para la intervención *{intervencion}* para el {fecha} en la Sala {sala}. Saludos cordiales.',
  signature: '',
};

export const DEFAULT_SETTINGS: AppSettings = {
  congregation: {
    name: '',
    address: '',
    weekendDay: null,
    weekendTime: '',
    midweekDay: null,
    midweekTime: '',
    hasAuxiliaryRoom: true,
  },
  messages: DEFAULT_MESSAGES,
  appearance: {
    darkMode: false,
  },
};

export const WEEK_DAYS: {value: WeekDay; label: string}[] = [
  {value: 1, label: 'Lunes'},
  {value: 2, label: 'Martes'},
  {value: 3, label: 'Miércoles'},
  {value: 4, label: 'Jueves'},
  {value: 5, label: 'Viernes'},
  {value: 6, label: 'Sábado'},
  {value: 7, label: 'Domingo'},
];

export interface MessageVariable {
  key: string;
  label: string;
}

/** Datos que se pueden insertar en cada mensaje, escritos como {clave}. */
export const MESSAGE_VARIABLES: Record<MessageTemplateKey, MessageVariable[]> =
  {
    invitation: [
      {key: 'orador', label: 'Orador'},
      {key: 'congregacion', label: 'Congregación'},
      {key: 'fecha', label: 'Fecha'},
      {key: 'hora', label: 'Hora'},
      {key: 'numero', label: 'Núm. de bosquejo'},
      {key: 'tema', label: 'Tema'},
      {key: 'direccion', label: 'Dirección'},
    ],
    assignment: [
      {key: 'nombre', label: 'Nombre'},
      {key: 'ayudante', label: 'Ayudante'},
      {key: 'intervencion', label: 'Intervención'},
      {key: 'fecha', label: 'Fecha'},
      {key: 'sala', label: 'Sala'},
    ],
    assignmentHelper: [
      {key: 'nombre', label: 'Ayudante'},
      {key: 'titular', label: 'Publicador'},
      {key: 'intervencion', label: 'Intervención'},
      {key: 'fecha', label: 'Fecha'},
      {key: 'sala', label: 'Sala'},
    ],
  };

export const APP_VERSION = '1.0.0';
