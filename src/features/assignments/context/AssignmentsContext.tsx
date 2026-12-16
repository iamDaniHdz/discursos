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
  AssignmentDraft,
  SavedAssignment,
} from '../models/assignment.types';

import type {ShareStatus} from '../../../shared/status/status';

import {
  createAssignmentId,
  loadAssignments,
  persistAssignments,
} from '../storage/assignment.storage';

interface AssignmentsContextValue {
  assignments: SavedAssignment[];
  isLoading: boolean;
  getAssignment: (id: string) => SavedAssignment | undefined;
  createAssignment: (draft: AssignmentDraft) => Promise<SavedAssignment>;
  updateAssignment: (
    id: string,
    draft: AssignmentDraft,
  ) => Promise<SavedAssignment | undefined>;
  /** Cambia el estado (pendiente, enviada, confirmada). */
  setAssignmentStatus: (id: string, status: ShareStatus) => Promise<void>;
  deleteAssignment: (id: string) => Promise<void>;
  /** Vuelve a agregar un elemento eliminado (para "Deshacer"). */
  restoreAssignment: (item: SavedAssignment) => Promise<void>;
  /**
   * Combina registros importados de un respaldo: agrega los que no
   * existen y actualiza los existentes solo si el importado es más
   * reciente. Nunca borra nada.
   */
  mergeAssignments: (items: SavedAssignment[]) => Promise<MergeResult>;
}

export interface MergeResult {
  added: number;
  updated: number;
}

const AssignmentsContext = createContext<AssignmentsContextValue | null>(
  null,
);

export function AssignmentsProvider({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const [assignments, setAssignments] = useState<SavedAssignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  /*
   * Copia sincrónica del estado para que varias operaciones
   * seguidas siempre partan de la versión más reciente.
   */
  const assignmentsRef = useRef<SavedAssignment[]>([]);

  useEffect(() => {
    let isMounted = true;

    loadAssignments().then(stored => {
      if (!isMounted) {
        return;
      }

      assignmentsRef.current = stored;
      setAssignments(stored);
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const commit = useCallback(
    async (next: SavedAssignment[]): Promise<void> => {
      assignmentsRef.current = next;
      setAssignments(next);
      await persistAssignments(next);
    },
    [],
  );

  const getAssignment = useCallback(
    (id: string) => assignments.find(assignment => assignment.id === id),
    [assignments],
  );

  const createAssignment = useCallback(
    async (draft: AssignmentDraft): Promise<SavedAssignment> => {
      const now = new Date().toISOString();

      const assignment: SavedAssignment = {
        ...draft,
        id: createAssignmentId(),
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      };

      await commit([assignment, ...assignmentsRef.current]);

      return assignment;
    },
    [commit],
  );

  const updateAssignment = useCallback(
    async (
      id: string,
      draft: AssignmentDraft,
    ): Promise<SavedAssignment | undefined> => {
      const current = assignmentsRef.current.find(item => item.id === id);

      if (!current) {
        return undefined;
      }

      const updated: SavedAssignment = {
        ...current,
        ...draft,
        updatedAt: new Date().toISOString(),
      };

      await commit(
        assignmentsRef.current.map(item => (item.id === id ? updated : item)),
      );

      return updated;
    },
    [commit],
  );

  const setAssignmentStatus = useCallback(
    async (id: string, status: ShareStatus): Promise<void> => {
      await commit(
        assignmentsRef.current.map(item =>
          item.id === id
            ? {...item, status, updatedAt: new Date().toISOString()}
            : item,
        ),
      );
    },
    [commit],
  );

  const deleteAssignment = useCallback(
    async (id: string): Promise<void> => {
      await commit(assignmentsRef.current.filter(item => item.id !== id));
    },
    [commit],
  );

  const restoreAssignment = useCallback(
    async (item: SavedAssignment): Promise<void> => {
      if (assignmentsRef.current.some(existing => existing.id === item.id)) {
        return;
      }

      await commit([item, ...assignmentsRef.current]);
    },
    [commit],
  );

  const mergeAssignments = useCallback(
    async (items: SavedAssignment[]): Promise<MergeResult> => {
      const byId = new Map(assignmentsRef.current.map(item => [item.id, item]));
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
      assignments,
      isLoading,
      getAssignment,
      createAssignment,
      updateAssignment,
      setAssignmentStatus,
      deleteAssignment,
      restoreAssignment,
      mergeAssignments,
    }),
    [
      assignments,
      isLoading,
      getAssignment,
      createAssignment,
      updateAssignment,
      setAssignmentStatus,
      deleteAssignment,
      restoreAssignment,
      mergeAssignments,
    ],
  );

  return (
    <AssignmentsContext.Provider value={value}>
      {children}
    </AssignmentsContext.Provider>
  );
}

export function useAssignments(): AssignmentsContextValue {
  const context = useContext(AssignmentsContext);

  if (!context) {
    throw new Error(
      'useAssignments debe usarse dentro de <AssignmentsProvider>.',
    );
  }

  return context;
}
