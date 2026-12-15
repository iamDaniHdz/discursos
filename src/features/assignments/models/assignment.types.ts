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
  createdAt: string;
  updatedAt: string;
}
