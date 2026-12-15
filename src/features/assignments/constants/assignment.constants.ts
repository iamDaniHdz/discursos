import type {
  AssignmentDraft,
  AssignmentRoom,
} from '../models/assignment.types';

export const ASSIGNMENT_ROOMS: AssignmentRoom[] = ['Principal', 'Auxiliar'];

export const INITIAL_ASSIGNMENT: AssignmentDraft = {
  name: '',
  helper: '',
  date: '',
  intervention: '',
  room: 'Principal',
};

/** Números con los que se antepone la intervención (ej. "3."). */
export const INTERVENTION_NUMBERS = ['3', '4', '5', '6'];

export const INTERVENTION_TYPES = [
  'Lectura de la Biblia',
  'Empecemos conversaciones',
  'Hagamos revisitas',
  'Hagamos discípulos',
  'Expliquemos nuestras creencias',
  '¿Qué dirías?',
];

/** Une número y tipo: ("3", "Lectura de la Biblia") → "3. Lectura de la Biblia". */
export function composeIntervention(number: string, type: string): string {
  return `${number}. ${type}`;
}

/** Separa "3. Lectura de la Biblia" en número y tipo. */
export function parseIntervention(intervention: string): {
  number: string | null;
  type: string | null;
} {
  const match = intervention.match(/^\s*(\d+)\.\s*(.+)$/);

  if (!match) {
    return {number: null, type: intervention.trim() || null};
  }

  return {number: match[1], type: match[2].trim()};
}
