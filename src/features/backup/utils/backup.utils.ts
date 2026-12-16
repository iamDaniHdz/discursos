import type {SavedInvitation} from '../../invitations/models/invitation.types';
import type {SavedAssignment} from '../../assignments/models/assignment.types';
import type {
  DirectoryGroup,
  DirectorySpeaker,
} from '../../directory/models/directory.types';

/** Identifica los archivos de respaldo de esta app. */
/*
 * Identificador interno de los respaldos. Se conserva aunque la app ahora
 * se llame "Reuniones", para que los respaldos anteriores se sigan
 * pudiendo importar.
 */
const BACKUP_APP_ID = 'discursos';

/** Sube si en el futuro cambia la forma del archivo. */
const BACKUP_VERSION = 1;

/** Oradores y congregaciones agregados o editados en el teléfono. */
export interface BackupDirectory {
  speakers: DirectorySpeaker[];
  groups: DirectoryGroup[];
}

export interface BackupData {
  invitations: SavedInvitation[];
  assignments: SavedAssignment[];
  /** Opcional: los respaldos anteriores no lo tienen. */
  directory?: BackupDirectory;
}

interface BackupFile extends BackupData {
  app: string;
  version: number;
  exportedAt: string;
}

export function buildBackupJson(data: BackupData): string {
  const file: BackupFile = {
    app: BACKUP_APP_ID,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    invitations: data.invitations,
    assignments: data.assignments,
    directory: data.directory,
  };

  return JSON.stringify(file, null, 2);
}

/** "respaldo-reuniones-2026-12-15" (sin extensión). */
export function buildBackupFileName(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `respaldo-reuniones-${date.getFullYear()}-${month}-${day}`;
}

export class InvalidBackupError extends Error {}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function hasStringFields(
  value: Record<string, unknown>,
  fields: string[],
): boolean {
  return fields.every(field => typeof value[field] === 'string');
}

const BASE_FIELDS = ['id', 'createdAt', 'updatedAt'];

const INVITATION_FIELDS = [
  ...BASE_FIELDS,
  'speechNumber',
  'topic',
  'speechDate',
  'speechTime',
  'hostCongregation',
  'speakerName',
  'speakerCongregation',
  'speakerContact',
];

const ASSIGNMENT_FIELDS = [
  ...BASE_FIELDS,
  'name',
  'helper',
  'date',
  'intervention',
  'room',
];

function isInvitation(value: unknown): value is SavedInvitation {
  return isRecord(value) && hasStringFields(value, INVITATION_FIELDS);
}

function isSpeaker(value: unknown): value is DirectorySpeaker {
  return (
    isRecord(value) &&
    hasStringFields(value, ['id', 'name', 'congregation', 'contact']) &&
    typeof value.active === 'boolean'
  );
}

function isGroup(value: unknown): value is DirectoryGroup {
  return (
    isRecord(value) &&
    hasStringFields(value, [
      'id',
      'name',
      'address',
      'phone',
      'wm_time',
      'mm_time',
    ]) &&
    typeof value.wm_dow === 'number' &&
    typeof value.mm_dow === 'number'
  );
}

function parseDirectory(value: unknown): BackupDirectory {
  if (!isRecord(value)) {
    return {speakers: [], groups: []};
  }

  return {
    speakers: Array.isArray(value.speakers)
      ? value.speakers.filter(isSpeaker)
      : [],
    groups: Array.isArray(value.groups) ? value.groups.filter(isGroup) : [],
  };
}

/** Total de registros que trae un respaldo. */
export function countBackupItems(data: BackupData): number {
  return (
    data.invitations.length +
    data.assignments.length +
    (data.directory?.speakers.length ?? 0) +
    (data.directory?.groups.length ?? 0)
  );
}

function isAssignment(value: unknown): value is SavedAssignment {
  return (
    isRecord(value) &&
    hasStringFields(value, ASSIGNMENT_FIELDS) &&
    (value.room === 'Principal' || value.room === 'Auxiliar')
  );
}

/**
 * Lee el contenido de un archivo de respaldo. Lanza InvalidBackupError
 * si no es un respaldo de esta app. Los registros dañados se omiten.
 */
export function parseBackup(text: string): BackupData {
  let parsed: unknown;

  try {
    parsed = JSON.parse(text);
  } catch {
    throw new InvalidBackupError('El archivo no es un respaldo válido.');
  }

  if (
    !isRecord(parsed) ||
    parsed.app !== BACKUP_APP_ID ||
    typeof parsed.version !== 'number'
  ) {
    throw new InvalidBackupError(
      'El archivo no es un respaldo de esta aplicación.',
    );
  }

  if (parsed.version > BACKUP_VERSION) {
    throw new InvalidBackupError(
      'El respaldo se hizo con una versión más nueva de la app. Actualízala para importarlo.',
    );
  }

  const invitations = Array.isArray(parsed.invitations)
    ? parsed.invitations.filter(isInvitation)
    : [];

  const assignments = Array.isArray(parsed.assignments)
    ? parsed.assignments.filter(isAssignment)
    : [];

  return {invitations, assignments, directory: parseDirectory(parsed.directory)};
}

const BASE64_CHARS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/**
 * Convierte texto a base64 respetando acentos y "ñ" (UTF-8), sin
 * depender de APIs que no siempre existen en React Native.
 */
// La codificación base64 trabaja con bits, por eso se permiten aquí.
/* eslint-disable no-bitwise */
export function utf8ToBase64(text: string): string {
  const bytes: number[] = [];

  encodeURIComponent(text).replace(
    /%([0-9A-F]{2})|[^%]/gi,
    (match: string, hex?: string) => {
      bytes.push(hex ? parseInt(hex, 16) : match.charCodeAt(0));
      return '';
    },
  );

  let output = '';

  for (let index = 0; index < bytes.length; index += 3) {
    const [a, b, c] = [bytes[index], bytes[index + 1], bytes[index + 2]];
    const triple = (a << 16) | ((b ?? 0) << 8) | (c ?? 0);

    output += BASE64_CHARS[(triple >> 18) & 63];
    output += BASE64_CHARS[(triple >> 12) & 63];
    output += b === undefined ? '=' : BASE64_CHARS[(triple >> 6) & 63];
    output += c === undefined ? '=' : BASE64_CHARS[triple & 63];
  }

  return output;
}
/* eslint-enable no-bitwise */
