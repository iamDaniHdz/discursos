import type {ShareStatus} from '../../../shared/status/status';

export interface InvitationDraft {
  speechNumber: string;
  topic: string;
  speechDate: string;
  speechTime: string;
  hostCongregation: string;

  speakerName: string;
  speakerCongregation: string;
  speakerContact: string;
}

export interface SavedInvitation extends InvitationDraft {
  id: string;
  /** Sin valor en las invitaciones anteriores: cuenta como "pending". */
  status?: ShareStatus;
  createdAt: string;
  updatedAt: string;
}
