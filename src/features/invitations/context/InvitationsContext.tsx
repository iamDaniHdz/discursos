import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import type {
  InvitationDraft,
  SavedInvitation,
} from '../models/invitation.types';

import {
  createInvitationId,
  loadInvitations,
  persistInvitations,
} from '../storage/invitation.storage';

interface InvitationsContextValue {
  invitations: SavedInvitation[];
  isLoading: boolean;
  getInvitation: (id: string) => SavedInvitation | undefined;
  createInvitation: (draft: InvitationDraft) => Promise<SavedInvitation>;
  updateInvitation: (
    id: string,
    draft: InvitationDraft,
  ) => Promise<SavedInvitation | undefined>;
  deleteInvitation: (id: string) => Promise<void>;
  /** Vuelve a agregar un elemento eliminado (para "Deshacer"). */
  restoreInvitation: (item: SavedInvitation) => Promise<void>;
}

const InvitationsContext = createContext<InvitationsContextValue | null>(
  null,
);

export function InvitationsProvider({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const [invitations, setInvitations] = useState<SavedInvitation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  /*
   * Copia sincrónica del estado para que varias operaciones
   * seguidas siempre partan de la versión más reciente.
   */
  const invitationsRef = useRef<SavedInvitation[]>([]);

  useEffect(() => {
    let isMounted = true;

    loadInvitations().then(stored => {
      if (!isMounted) {
        return;
      }

      invitationsRef.current = stored;
      setInvitations(stored);
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const commit = useCallback(
    async (next: SavedInvitation[]): Promise<void> => {
      invitationsRef.current = next;
      setInvitations(next);
      await persistInvitations(next);
    },
    [],
  );

  const getInvitation = useCallback(
    (id: string) => invitations.find(invitation => invitation.id === id),
    [invitations],
  );

  const createInvitation = useCallback(
    async (draft: InvitationDraft): Promise<SavedInvitation> => {
      const now = new Date().toISOString();

      const invitation: SavedInvitation = {
        ...draft,
        id: createInvitationId(),
        createdAt: now,
        updatedAt: now,
      };

      await commit([invitation, ...invitationsRef.current]);

      return invitation;
    },
    [commit],
  );

  const updateInvitation = useCallback(
    async (
      id: string,
      draft: InvitationDraft,
    ): Promise<SavedInvitation | undefined> => {
      const current = invitationsRef.current.find(item => item.id === id);

      if (!current) {
        return undefined;
      }

      const updated: SavedInvitation = {
        ...current,
        ...draft,
        updatedAt: new Date().toISOString(),
      };

      await commit(
        invitationsRef.current.map(item => (item.id === id ? updated : item)),
      );

      return updated;
    },
    [commit],
  );

  const deleteInvitation = useCallback(
    async (id: string): Promise<void> => {
      await commit(invitationsRef.current.filter(item => item.id !== id));
    },
    [commit],
  );

  const restoreInvitation = useCallback(
    async (item: SavedInvitation): Promise<void> => {
      if (invitationsRef.current.some(existing => existing.id === item.id)) {
        return;
      }

      await commit([item, ...invitationsRef.current]);
    },
    [commit],
  );

  const value = useMemo(
    () => ({
      invitations,
      isLoading,
      getInvitation,
      createInvitation,
      updateInvitation,
      deleteInvitation,
      restoreInvitation,
    }),
    [
      invitations,
      isLoading,
      getInvitation,
      createInvitation,
      updateInvitation,
      deleteInvitation,
      restoreInvitation,
    ],
  );

  return (
    <InvitationsContext.Provider value={value}>
      {children}
    </InvitationsContext.Provider>
  );
}

export function useInvitations(): InvitationsContextValue {
  const context = useContext(InvitationsContext);

  if (!context) {
    throw new Error(
      'useInvitations debe usarse dentro de <InvitationsProvider>.',
    );
  }

  return context;
}
