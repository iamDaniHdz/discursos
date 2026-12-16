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

import type {ShareStatus} from '../../../shared/status/status';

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
  /** Cambia el estado (pendiente, enviada, confirmada). */
  setInvitationStatus: (id: string, status: ShareStatus) => Promise<void>;
  deleteInvitation: (id: string) => Promise<void>;
  /** Vuelve a agregar un elemento eliminado (para "Deshacer"). */
  restoreInvitation: (item: SavedInvitation) => Promise<void>;
  /**
   * Combina registros importados de un respaldo: agrega los que no
   * existen y actualiza los existentes solo si el importado es más
   * reciente. Nunca borra nada.
   */
  mergeInvitations: (items: SavedInvitation[]) => Promise<MergeResult>;
}

export interface MergeResult {
  added: number;
  updated: number;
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
        status: 'pending',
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

  const setInvitationStatus = useCallback(
    async (id: string, status: ShareStatus): Promise<void> => {
      await commit(
        invitationsRef.current.map(item =>
          item.id === id
            ? {...item, status, updatedAt: new Date().toISOString()}
            : item,
        ),
      );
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

  const mergeInvitations = useCallback(
    async (items: SavedInvitation[]): Promise<MergeResult> => {
      const byId = new Map(invitationsRef.current.map(item => [item.id, item]));
      let added = 0;
      let updated = 0;

      items.forEach(item => {
        const existing = byId.get(item.id);

        if (!existing) {
          byId.set(item.id, item);
          added += 1;
        } else if (item.updatedAt > existing.updatedAt) {
          byId.set(item.id, item);
          updated += 1;
        }
      });

      if (added > 0 || updated > 0) {
        await commit(Array.from(byId.values()));
      }

      return {added, updated};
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
      setInvitationStatus,
      deleteInvitation,
      restoreInvitation,
      mergeInvitations,
    }),
    [
      invitations,
      isLoading,
      getInvitation,
      createInvitation,
      updateInvitation,
      setInvitationStatus,
      deleteInvitation,
      restoreInvitation,
      mergeInvitations,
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
