import type {
  DirectoryGroup,
  DirectorySpeaker,
} from '../models/directory.types';

function normalize(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase('es-MX')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

/** Coincide sin importar mayúsculas ni acentos. */
export function matchesText(value: string, query: string): boolean {
  return normalize(value).includes(normalize(query));
}

export function sortByName<T extends {name: string}>(items: T[]): T[] {
  return [...items].sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

/** Congregaciones cuyo nombre contiene el texto (para sugerencias). */
export function findGroups(
  groups: DirectoryGroup[],
  value: string,
  limit = 5,
): DirectoryGroup[] {
  if (value.trim().length < 2) {
    return [];
  }

  return groups.filter(group => matchesText(group.name, value)).slice(0, limit);
}

/** Oradores activos cuyo nombre contiene el texto (para sugerencias). */
export function findSpeakers(
  speakers: DirectorySpeaker[],
  value: string,
  limit = 5,
): DirectorySpeaker[] {
  if (value.trim().length < 2) {
    return [];
  }

  return speakers
    .filter(speaker => speaker.active && matchesText(speaker.name, value))
    .slice(0, limit);
}

/** Busca una congregación por su nombre exacto (sin acentos ni mayúsculas). */
export function findGroupByName(
  groups: DirectoryGroup[],
  name: string,
): DirectoryGroup | undefined {
  const target = normalize(name);

  return target ? groups.find(group => normalize(group.name) === target) : undefined;
}

/** "juan-perez-k3f9a2" */
export function createDirectoryId(name: string): string {
  const slug = normalize(name)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);

  return `${slug || 'registro'}-${Math.random().toString(36).slice(2, 8)}`;
}

/** "19:00:00" → "19:00" */
export function toShortTime(time: string): string {
  return /^\d{2}:\d{2}/.test(time) ? time.slice(0, 5) : '';
}

/** "19:00" → "19:00:00" (formato de la lista de congregaciones). */
export function toLongTime(time: string): string {
  return time ? `${time.slice(0, 5)}:00` : '';
}
