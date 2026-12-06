import styles from '../backoffice.module.css';

const ACCENT = '#2f4ba8';

function points(data: number[], width: number, height: number, pad = 2) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const span = max - min || 1;
  const stepX = (width - pad * 2) / (data.length - 1 || 1);
  return data.map((v, i) => {
    const x = pad + i * stepX;
    const y = pad + (height - pad * 2) * (1 - (v - min) / span);
    return [x, y] as const;
  });
}

/** Petite courbe d'aperçu, sans axes. */
export function Sparkline({
  data,
  ariaLabel,
  height = 60,
}: {
  data: number[];
  ariaLabel: string;
  height?: number;
}) {
  const width = 600;
  const pts = points(data, width, height);
  const line = pts.map(([x, y]) => `${x},${y}`).join(' ');
  const area = `${pts[0][0]},${height} ${line} ${pts[pts.length - 1][0]},${height}`;
  return (
    <svg
      className={styles.chartSvg}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      role="img"
      aria-label={ariaLabel}
    >
      <polygon points={area} fill={ACCENT} opacity="0.08" />
      <polyline points={line} fill="none" stroke={ACCENT} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

/** Courbe avec repères min/max/dernier et une grille légère. */
export function LineChart({
  data,
  ariaLabel,
  unit = '',
  height = 140,
}: {
  data: number[];
  ariaLabel: string;
  unit?: string;
  height?: number;
}) {
  const width = 600;
  const pts = points(data, width, height, 8);
  const line = pts.map(([x, y]) => `${x},${y}`).join(' ');
  const max = Math.max(...data);
  const min = Math.min(...data);
  const last = data[data.length - 1];
  return (
    <div>
      <svg
        className={styles.chartSvg}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={ariaLabel}
      >
        <line x1="0" y1={height - 8} x2={width} y2={height - 8} stroke="#e2e5ea" strokeWidth="1" />
        <polyline points={line} fill="none" stroke={ACCENT} strokeWidth="2" strokeLinejoin="round" />
        {pts.length > 0 && (
          <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="3" fill={ACCENT} />
        )}
      </svg>
      <div className={styles.legend}>
        <span>
          min {min}
          {unit}
        </span>
        <span>
          max {max}
          {unit}
        </span>
        <span>
          dernier {last}
          {unit}
        </span>
      </div>
    </div>
  );
}

/** Grille de rétention par cohorte (dégradé d'intensité selon le %). */
export function CohortGrid({ cohorts }: { cohorts: { cohort: string; retention: number[] }[] }) {
  const weeks = Math.max(...cohorts.map((c) => c.retention.length));
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Cohorte</th>
            {Array.from({ length: weeks }, (_, i) => (
              <th key={i} className={styles.numeric}>
                S+{i}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cohorts.map((row) => (
            <tr key={row.cohort}>
              <td>{row.cohort}</td>
              {Array.from({ length: weeks }, (_, i) => {
                const v = row.retention[i];
                return (
                  <td
                    key={i}
                    className={styles.numeric}
                    style={
                      v === undefined
                        ? undefined
                        : { background: `rgba(47, 75, 168, ${0.06 + (v / 100) * 0.4})` }
                    }
                  >
                    {v === undefined ? '' : `${v}%`}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Barres horizontales simples (classements). */
export function BarList({
  rows,
  unit = '',
}: {
  rows: { label: string; value: number; tint?: string }[];
  unit?: string;
}) {
  const max = Math.max(...rows.map((r) => r.value)) || 1;
  return (
    <div>
      {rows.map((row) => (
        <div key={row.label} className={styles.barRow}>
          <span>{row.label}</span>
          <span className={styles.barTrack}>
            <span
              className={styles.barFill}
              style={{ width: `${(row.value / max) * 100}%`, background: row.tint ?? ACCENT }}
            />
          </span>
          <span className={styles.numeric}>
            {row.value.toLocaleString('fr-FR')}
            {unit}
          </span>
        </div>
      ))}
    </div>
  );
}
