import type {Group} from '../../invitations/models/group.types';
import type {Speaker} from '../../invitations/models/speaker.types';

/** Orador del directorio. `updatedAt` existe si se editó en el teléfono. */
export interface DirectorySpeaker extends Speaker {
  updatedAt?: string;
}

/**
 * Congregación del directorio. Los días de reunión van de 1 (lunes) a
 * 7 (domingo), o 0 si no se conocen; las horas en formato HH:mm:ss.
 */
export interface DirectoryGroup extends Group {
  updatedAt?: string;
}

export type SpeakerDraft = Omit<DirectorySpeaker, 'id' | 'updatedAt'>;
export type GroupDraft = Omit<DirectoryGroup, 'id' | 'updatedAt'>;

/**
 * Cambios hechos en el teléfono sobre la lista que viene con la app:
 * registros nuevos o editados, y los de la lista base que se borraron.
 */
export interface DirectoryChanges {
  speakers: DirectorySpeaker[];
  groups: DirectoryGroup[];
  deletedSpeakerIds: string[];
  deletedGroupIds: string[];
}
