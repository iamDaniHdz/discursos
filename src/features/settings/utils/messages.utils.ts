import moment from 'moment';
import 'moment/locale/es';

import {findGroupByName} from '../../directory/utils/directory.utils';
import {formatDisplayTime} from '../../invitations/utils/date.utils';
import {DEFAULT_MESSAGES} from '../constants/settings.constants';

import type {DirectoryGroup} from '../../directory/models/directory.types';
import type {InvitationDraft} from '../../invitations/models/invitation.types';
import type {AssignmentDraft} from '../../assignments/models/assignment.types';
import type {
  AppSettings,
  MessageSettings,
  MessageTemplateKey,
} from '../models/settings.types';

export type MessageValues = Record<string, string>;

/** Reemplaza cada {clave} por su valor; las claves desconocidas se dejan igual. */
export function renderTemplate(template: string, values: MessageValues): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? values[key] : match,
  );
}

/** Arma el mensaje final: plantilla (o la original si está vacía) + firma. */
export function composeMessage(
  messages: MessageSettings,
  key: MessageTemplateKey,
  values: MessageValues,
): string {
  const template = messages[key].trim() || DEFAULT_MESSAGES[key];
  const body = renderTemplate(template, values).trim();
  const signature = messages.signature.trim();

  return signature ? `${body}\n\n${signature}` : body;
}

/** "domingo 20 de diciembre" */
function formatMessageDate(date: string): string {
  return date ? moment(date).locale('es').format('dddd D [de] MMMM') : '';
}

/** Dirección de la congregación: la propia o la del directorio. */
function findAddress(
  congregation: string,
  settings: AppSettings,
  groups: DirectoryGroup[],
): string {
  const name = congregation.trim().toLocaleLowerCase('es-MX');

  if (!name) {
    return '';
  }

  if (settings.congregation.name.trim().toLocaleLowerCase('es-MX') === name) {
    return settings.congregation.address.trim();
  }

  const group = findGroupByName(groups, congregation);

  return group?.address.replace(/\r?\n/g, ', ').trim() ?? '';
}

export function getInvitationValues(
  invitation: InvitationDraft,
  settings: AppSettings,
  groups: DirectoryGroup[],
): MessageValues {
  return {
    orador: invitation.speakerName,
    congregacion: invitation.hostCongregation,
    fecha: formatMessageDate(invitation.speechDate),
    hora: formatDisplayTime(invitation.speechTime),
    numero: invitation.speechNumber,
    tema: invitation.topic,
    direccion: findAddress(invitation.hostCongregation, settings, groups),
  };
}

export function getAssignmentValues(
  assignment: AssignmentDraft,
  recipient: 'main' | 'helper',
): MessageValues {
  const common = {
    intervencion: assignment.intervention,
    fecha: formatMessageDate(assignment.date),
    sala: assignment.room,
  };

  return recipient === 'helper'
    ? {...common, nombre: assignment.helper, titular: assignment.name}
    : {...common, nombre: assignment.name, ayudante: assignment.helper};
}

export function buildInvitationMessage(
  invitation: InvitationDraft,
  settings: AppSettings,
  groups: DirectoryGroup[],
): string {
  return composeMessage(
    settings.messages,
    'invitation',
    getInvitationValues(invitation, settings, groups),
  );
}

export function buildAssignmentMessage(
  assignment: AssignmentDraft,
  recipient: 'main' | 'helper',
  settings: AppSettings,
): string {
  return composeMessage(
    settings.messages,
    recipient === 'helper' ? 'assignmentHelper' : 'assignment',
    getAssignmentValues(assignment, recipient),
  );
}

/** Datos de ejemplo para la vista previa de los mensajes. */
export function getSampleValues(
  key: MessageTemplateKey,
  settings: AppSettings,
  groups: DirectoryGroup[],
): MessageValues {
  const nextSunday = moment().isoWeekday(7).format('YYYY-MM-DD');

  if (key === 'invitation') {
    return getInvitationValues(
      {
        speechNumber: '15',
        topic: 'Mostremos bondad en un mundo duro',
        speechDate: nextSunday,
        speechTime: settings.congregation.weekendTime || '10:00',
        hostCongregation: settings.congregation.name || 'Floresta-Mérida, Yuc.',
        speakerName: 'Juan Pérez',
        speakerCongregation: '',
        speakerContact: '',
      },
      settings,
      groups,
    );
  }

  return getAssignmentValues(
    {
      name: 'María López',
      helper: 'Ana Gómez',
      date: moment().isoWeekday(2).format('YYYY-MM-DD'),
      intervention: '4. Empecemos conversaciones',
      room: 'Principal',
    },
    key === 'assignmentHelper' ? 'helper' : 'main',
  );
}
