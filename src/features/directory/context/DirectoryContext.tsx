import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import groupsJson from '../../../data/groups.json';
import speakersJson from '../../../data/speakers.json';

import {
  EMPTY_CHANGES,
  loadDirectoryChanges,
  persistDirectoryChanges,
} from '../storage/directory.storage';
import {createDirectoryId, sortByName} from '../utils/directory.utils';

import type {MergeResult} from '../../assignments/context/AssignmentsContext';
import type {
  DirectoryChanges,
  DirectoryGroup,
  DirectorySpeaker,
  GroupDraft,
  SpeakerDraft,
} from '../models/directory.types';

/** Lista que viene con la app (archivos de src/data). */
const BASE_SPEAKERS = speakersJson as DirectorySpeaker[];
const BASE_GROUPS = groupsJson as DirectoryGroup[];

interface DirectoryContextValue {
  /** Oradores ordenados por nombre (incluye inactivos). */
  speakers: DirectorySpeaker[];
  /** Congregaciones ordenadas por nombre. */
  groups: DirectoryGroup[];
  isLoading: boolean;

  getSpeaker: (id: string) => DirectorySpeaker | undefined;
  getGroup: (id: string) => DirectoryGroup | undefined;

  saveSpeaker: (draft: SpeakerDraft, id?: string) => Promise<DirectorySpeaker>;
  deleteSpeaker: (id: string) => Promise<void>;
  saveGroup: (draft: GroupDraft, id?: string) => Promise<DirectoryGroup>;
  deleteGroup: (id: string) => Promise<void>;

  /** Registros agregados o editados en el teléfono (para el respaldo). */
  changes: DirectoryChanges;
  /**
   * Agrega los registros de un respaldo: los que faltan y los que
   * tienen cambios más recientes. Nunca borra nada.
   */
  mergeDirectory: (data: {
    speakers: DirectorySpeaker[];
    groups: DirectoryGroup[];
  }) => Promise<MergeResult>;
}

const DirectoryContext = createContext<DirectoryContextValue | null>(null);

/** Lista base sin los borrados, con los registros del teléfono encima. */
function combine<T extends {id: string}>(
  base: T[],
  local: T[],
  deletedIds: string[],
): T[] {
  const hidden = new Set([...deletedIds, ...local.map(item => item.id)]);

  return [...base.filter(item => !hidden.has(item.id)), ...local];
}

/** Agrega o reemplaza un registro en la lista del teléfono. */
function upsert<T extends {id: string}>(items: T[], item: T): T[] {
  const index = items.findIndex(existing => existing.id === item.id);

  if (index === -1) {
    return [...items, item];
  }

  const next = [...items];
  next[index] = item;

  return next;
}

/** Compara dos registros sin la fecha de edición. */
function sameContent<T extends {updatedAt?: string}>(a: T, b: T): boolean {
  const withoutDate = (item: T) => JSON.stringify({...item, updatedAt: null});

  return withoutDate(a) === withoutDate(b);
}

export function DirectoryProvider({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const [changes, setChanges] = useState<DirectoryChanges>(EMPTY_CHANGES);
  const [isLoading, setIsLoading] = useState(true);

  // Último valor, para que dos guardados seguidos no se pisen.
  const changesRef = useRef(changes);

  useEffect(() => {
    let active = true;

    loadDirectoryChanges()
      .then(loaded => {
        if (active) {
          changesRef.current = loaded;
          setChanges(loaded);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const commit = useCallback(async (next: DirectoryChanges) => {
    await persistDirectoryChanges(next);
    changesRef.current = next;
    setChanges(next);
  }, []);

  const speakers = useMemo(
    () =>
      sortByName(
        combine(BASE_SPEAKERS, changes.speakers, changes.deletedSpeakerIds),
      ),
    [changes.speakers, changes.deletedSpeakerIds],
  );

  const groups = useMemo(
    () =>
      sortByName(combine(BASE_GROUPS, changes.groups, changes.deletedGroupIds)),
    [changes.groups, changes.deletedGroupIds],
  );

  const getSpeaker = useCallback(
    (id: string) => speakers.find(item => item.id === id),
    [speakers],
  );

  const getGroup = useCallback(
    (id: string) => groups.find(item => item.id === id),
    [groups],
  );

  const saveSpeaker = useCallback(
    async (draft: SpeakerDraft, id?: string) => {
      const speaker: DirectorySpeaker = {
        ...draft,
        id: id ?? createDirectoryId(draft.name),
        updatedAt: new Date().toISOString(),
      };
      const current = changesRef.current;

      await commit({...current, speakers: upsert(current.speakers, speaker)});

      return speaker;
    },
    [commit],
  );

  const saveGroup = useCallback(
    async (draft: GroupDraft, id?: string) => {
      const group: DirectoryGroup = {
        ...draft,
        id: id ?? createDirectoryId(draft.name),
        updatedAt: new Date().toISOString(),
      };
      const current = changesRef.current;

      await commit({...current, groups: upsert(current.groups, group)});

      return group;
    },
    [commit],
  );

  const deleteSpeaker = useCallback(
    async (id: string) => {
      const current = changesRef.current;
      const isBase = BASE_SPEAKERS.some(item => item.id === id);

      await commit({
        ...current,
        speakers: current.speakers.filter(item => item.id !== id),
        deletedSpeakerIds: isBase
          ? [...new Set([...current.deletedSpeakerIds, id])]
          : current.deletedSpeakerIds,
      });
    },
    [commit],
  );

  const deleteGroup = useCallback(
    async (id: string) => {
      const current = changesRef.current;
      const isBase = BASE_GROUPS.some(item => item.id === id);

      await commit({
        ...current,
        groups: current.groups.filter(item => item.id !== id),
        deletedGroupIds: isBase
          ? [...new Set([...current.deletedGroupIds, id])]
          : current.deletedGroupIds,
      });
    },
    [commit],
  );

  const mergeDirectory = useCallback(
    async (data: {speakers: DirectorySpeaker[]; groups: DirectoryGroup[]}) => {
      const current = changesRef.current;
      let added = 0;
      let updated = 0;

      function mergeList<T extends {id: string; updatedAt?: string}>(
        visible: T[],
        local: T[],
        deletedIds: string[],
        incoming: T[],
      ): {local: T[]; deletedIds: string[]} {
        let nextLocal = local;
        let nextDeleted = deletedIds;

        incoming.forEach(item => {
          const existing = visible.find(entry => entry.id === item.id);

          if (!existing) {
            added += 1;
          } else if (
            !sameContent(existing, item) &&
            (item.updatedAt ?? '') > (existing.updatedAt ?? '')
          ) {
            updated += 1;
          } else {
            return;
          }

          nextLocal = upsert(nextLocal, item);
          nextDeleted = nextDeleted.filter(id => id !== item.id);
        });

        return {local: nextLocal, deletedIds: nextDeleted};
      }

      const mergedSpeakers = mergeList(
        speakers,
        current.speakers,
        current.deletedSpeakerIds,
        data.speakers,
      );
      const mergedGroups = mergeList(
        groups,
        current.groups,
        current.deletedGroupIds,
        data.groups,
      );

      if (added > 0 || updated > 0) {
        await commit({
          speakers: mergedSpeakers.local,
          groups: mergedGroups.local,
          deletedSpeakerIds: mergedSpeakers.deletedIds,
          deletedGroupIds: mergedGroups.deletedIds,
        });
      }

      return {added, updated};
    },
    [commit, groups, speakers],
  );

  const value = useMemo(
    () => ({
      speakers,
      groups,
      isLoading,
      getSpeaker,
      getGroup,
      saveSpeaker,
      deleteSpeaker,
      saveGroup,
      deleteGroup,
      changes,
      mergeDirectory,
    }),
    [
      speakers,
      groups,
      isLoading,
      getSpeaker,
      getGroup,
      saveSpeaker,
      deleteSpeaker,
      saveGroup,
      deleteGroup,
      changes,
      mergeDirectory,
    ],
  );

  return (
    <DirectoryContext.Provider value={value}>
      {children}
    </DirectoryContext.Provider>
  );
}

export function useDirectory(): DirectoryContextValue {
  const context = useContext(DirectoryContext);

  if (!context) {
    throw new Error('useDirectory must be used inside DirectoryProvider');
  }

  return context;
}
