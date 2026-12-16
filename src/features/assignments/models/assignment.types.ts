import type {ShareStatus} from '../../../shared/status/status';

export type AssignmentRoom = 'Principal' | 'Auxiliar';

export interface AssignmentDraft {
  name: string;
  helper: string;
  /** Fecha en formato YYYY-MM-DD. */
  date: string;
  intervention: string;
  room: AssignmentRoom;
}

export interface SavedAssignment extends AssignmentDraft {
  id: string;
  /** Sin valor en las asignaciones anteriores: cuenta como "pending". */
  status?: ShareStatus;
  createdAt: string;
  updatedAt: string;
}
