import {NativeModules} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import Share from 'react-native-share';
import {
  errorCodes,
  isErrorWithCode,
  pick,
  types,
} from '@react-native-documents/picker';

import {
  buildBackupFileName,
  buildBackupJson,
  parseBackup,
  utf8ToBase64,
  type BackupData,
} from '../utils/backup.utils';

interface BackupFileModule {
  readText: (uri: string) => Promise<string>;
}

/** Módulo nativo propio (android/.../BackupFileModule.kt). */
const BackupFile = NativeModules.BackupFile as BackupFileModule;

const LAST_BACKUP_KEY = '@discursos/backup/lastExportedAt';

/**
 * Genera el archivo de respaldo y abre el menú de compartir para
 * guardarlo en Drive, enviarlo por WhatsApp, correo, etc.
 * Devuelve `true` si el usuario lo compartió.
 */
export async function exportBackup(data: BackupData): Promise<boolean> {
  const json = buildBackupJson(data);

  const result = await Share.open({
    url: `data:application/json;base64,${utf8ToBase64(json)}`,
    type: 'application/json',
    filename: buildBackupFileName(),
    title: 'Respaldo de Discursos',
    failOnCancel: false,
    /*
     * El archivo temporal se guarda en la caché interna: es la única
     * carpeta que el FileProvider de react-native-share permite
     * compartir. En la caché externa (la opción por defecto) Android
     * no puede generar el enlace y la librería falla.
     */
    useInternalStorage: true,
  });

  if (result.success) {
    await AsyncStorage.setItem(LAST_BACKUP_KEY, new Date().toISOString());
  }

  return Boolean(result.success);
}

export async function getLastBackupDate(): Promise<Date | null> {
  const value = await AsyncStorage.getItem(LAST_BACKUP_KEY);

  return value ? new Date(value) : null;
}

/**
 * Abre el selector de archivos del sistema y lee el respaldo elegido.
 * Devuelve `null` si el usuario cancela. Lanza un error si el archivo
 * no se puede leer o no es un respaldo válido.
 */
export async function pickBackupFile(): Promise<BackupData | null> {
  let uri: string;

  try {
    // Se aceptan todos los tipos: al descargar de WhatsApp o Drive, el
    // archivo no siempre conserva el tipo JSON. El contenido se valida.
    const [file] = await pick({type: [types.allFiles]});
    uri = file.uri;
  } catch (error) {
    if (
      isErrorWithCode(error) &&
      error.code === errorCodes.OPERATION_CANCELED
    ) {
      return null;
    }

    throw error;
  }

  return readBackupFromUri(uri);
}

/**
 * Lee un respaldo desde una ruta del sistema: la del selector de
 * archivos o la de un archivo abierto desde otra app (WhatsApp, Drive).
 */
export async function readBackupFromUri(uri: string): Promise<BackupData> {
  // No se usa fetch(): en RN 0.82 falla con archivos locales en Android.
  const text = await BackupFile.readText(uri);

  return parseBackup(text);
}
