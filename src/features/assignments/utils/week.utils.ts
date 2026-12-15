import moment from 'moment';
import 'moment/locale/es';

/*
 * Las semanas van de lunes a domingo. Cada semana pertenece al mes
 * (y al año) en que cae su lunes, así una semana nunca aparece en
 * dos meses distintos. La "clave" de una semana es la fecha de su
 * lunes en formato YYYY-MM-DD.
 */
export function getWeekKey(date: string | Date): string {
  return moment(date).startOf('isoWeek').format('YYYY-MM-DD');
}

/** "Semana del 14 al 20 de diciembre" o "Semana del 29 de diciembre al 4 de enero". */
export function formatWeekTitle(weekKey: string): string {
  const start = moment(weekKey).locale('es');
  const end = start.clone().add(6, 'days');

  return start.month() === end.month()
    ? `Semana del ${start.format('D')} al ${end.format('D [de] MMMM')}`
    : `Semana del ${start.format('D [de] MMMM')} al ${end.format(
        'D [de] MMMM',
      )}`;
}
