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
  createdAt: string;
  updatedAt: string;
}
