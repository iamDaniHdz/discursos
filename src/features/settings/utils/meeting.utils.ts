import moment from 'moment';

import type {WeekDay} from '../models/settings.types';

/**
 * Próxima fecha (hoy incluido) que cae en ese día de la semana.
 * Sirve para proponer la fecha de la siguiente reunión.
 */
export function getNextMeetingDate(day: WeekDay, from: Date = new Date()): Date {
  const date = moment(from).startOf('day');
  const daysAhead = (day - date.isoWeekday() + 7) % 7;

  return date.add(daysAhead, 'days').hour(12).toDate();
}
