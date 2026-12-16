import type {SavedInvitation} from '../models/invitation.types';

/**
 * - `local`: un orador de mi congregación discursa en mi congregación.
 * - `visitor`: un orador de otra congregación discursa en mi congregación.
 * - `outgoing`: un orador de mi congregación sale a discursar a otra.
 */
export type InvitationKind = 'local' | 'visitor' | 'outgoing';

/** Sin mayúsculas, acentos ni espacios de más, para comparar nombres. */
function normalizeName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Clasifica una invitación comparando sus congregaciones con
 * "Mi congregación" de Ajustes. Sin ese nombre no se puede saber,
 * y devuelve `null`.
 */
export function getInvitationKind(
  invitation: Pick<SavedInvitation, 'speakerCongregation' | 'hostCongregation'>,
  myCongregation: string,
): InvitationKind | null {
  const mine = normalizeName(myCongregation);

  if (!mine) {
    return null;
  }

  const isMySpeaker = normalizeName(invitation.speakerCongregation) === mine;
  const isMyHall = normalizeName(invitation.hostCongregation) === mine;

  if (isMySpeaker && !isMyHall) {
    return 'outgoing';
  }

  return isMySpeaker ? 'local' : 'visitor';
}
