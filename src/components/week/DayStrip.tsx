import { DAYS } from '@/domain/data/catalog';
import styles from './week.module.css';

interface Props {
  weekStart: string;
  /** Nombre de jours planifiés. */
  days: number;
  /** Jour entièrement cuisiné (tous ses repas), indexé par jour. */
  doneByDay: boolean[];
  /** Jour courant, trait coloré à gauche (jour J). */
  today: number;
  selected: number;
  onSelect: (day: number) => void;
}

/** Bande des 7 jours : jour choisi en sombre, point plein = jour cuisiné, point vide = prévu, trait = jour J. */
export function DayStrip({ weekStart, days, doneByDay, today, selected, onSelect }: Props) {
  const monday = new Date(`${weekStart}T12:00:00`);
  return (
    <div role="group" aria-label="Choisir un jour" className={styles.days}>
      {DAYS.map((name, day) => {
        const date = new Date(monday);
        date.setDate(monday.getDate() + day);
        const planned = day < days;
        const done = planned && Boolean(doneByDay[day]);
        const status = planned ? (done ? 'repas cuisinés' : 'repas prévus') : 'pas de repas prévu';
        return (
          <button
            key={name}
            type="button"
            className={`${styles.dayButton} ${day === today ? styles.dayToday : ''}`}
            aria-pressed={day === selected}
            aria-current={day === today ? 'date' : undefined}
            aria-label={`${name} ${date.getDate()}${day === today ? ', aujourd’hui' : ''}, ${status}`}
            disabled={!planned}
            onClick={() => onSelect(day)}
          >
            <span className={styles.dayShort}>{name.slice(0, 3).toUpperCase()}</span>
            <span className={planned ? styles.dayNum : styles.dayFree}>{planned ? date.getDate() : 'libre'}</span>
            <span className={styles.dayDot} data-state={planned ? (done ? 'done' : 'planned') : 'none'} aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
