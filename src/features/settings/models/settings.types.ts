/** Día de la semana ISO: 1 = lunes … 7 = domingo. */
export type WeekDay = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface CongregationSettings {
  name: string;
  /** Dirección del Salón del Reino. */
  address: string;

  weekendDay: WeekDay | null;
  /** Hora en formato HH:mm, o vacío. */
  weekendTime: string;

  midweekDay: WeekDay | null;
  /** Hora en formato HH:mm, o vacío. */
  midweekTime: string;

  /** Si es false, no se ofrece la sala auxiliar en las asignaciones. */
  hasAuxiliaryRoom: boolean;
}

export interface MessageSettings {
  /** Mensaje al compartir una invitación de discurso. */
  invitation: string;
  /** Mensaje al compartir una asignación con el publicador. */
  assignment: string;
  /** Mensaje al compartir una asignación con el ayudante. */
  assignmentHelper: string;
  /** Texto opcional que se agrega al final de todos los mensajes. */
  signature: string;
}

export interface AppearanceSettings {
  /** Modo oscuro de la app, sin importar el modo del teléfono. */
  darkMode: boolean;
}

export interface AppSettings {
  congregation: CongregationSettings;
  messages: MessageSettings;
  appearance: AppearanceSettings;
}

export type MessageTemplateKey = Exclude<keyof MessageSettings, 'signature'>;
