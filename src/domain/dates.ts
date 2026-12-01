/** Lundi de la semaine de `date`, au format AAAA-MM-JJ (heure locale). */
export function weekStartOf(date = new Date()): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const shift = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - shift);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Index du jour courant dans la semaine commencée à `weekStart` (0 = lundi). Négatif ou >6 hors semaine. */
export function dayIndexInWeek(weekStart: string, date = new Date()): number {
  const [y, m, d] = weekStart.split('-').map(Number);
  const start = new Date(y, m - 1, d);
  const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((today.getTime() - start.getTime()) / 86400000);
}

/** Millisecondes jusqu'au prochain minuit local (pour faire basculer la date du jour). */
export function msUntilMidnight(date = new Date()): number {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  return next.getTime() - date.getTime();
}

const LONG = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' });

/** « 2026-11-09 » → « 9 novembre » */
export function formatDayMonth(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  return LONG.format(new Date(y, m - 1, d));
}
