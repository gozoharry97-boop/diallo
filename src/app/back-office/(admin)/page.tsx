import type { Metadata } from 'next';
import { ADMIN_STATS, DAILY_ACTIVE } from './mock';
import { Sparkline } from './charts';
import styles from '../backoffice.module.css';

export const metadata: Metadata = { title: 'B01 Accueil · Back-office' };

export default function AdminHomePage() {
  return (
    <>
      <header className={styles.pageHead}>
        <div>
          <h1 className={styles.pageTitle}>Accueil admin</h1>
          <p className={styles.pageSub}>Vue d&apos;ensemble de l&apos;activité Diallo.</p>
        </div>
      </header>

      <p className={`${styles.notice} ${styles.noticeMuted}`}>
        Données de démonstration — à brancher sur les analytics et Supabase.
      </p>

      <div className={styles.statGrid}>
        {ADMIN_STATS.map((stat) => (
          <div key={stat.label} className={styles.statCard}>
            <p className={styles.statLabel}>{stat.label}</p>
            <p className={styles.statValue}>{stat.value}</p>
            <p
              className={`${styles.statDelta} ${
                stat.delta === null || stat.delta === 0
                  ? styles.deltaFlat
                  : stat.delta > 0
                    ? styles.deltaPos
                    : styles.deltaNeg
              }`}
            >
              {stat.deltaLabel}
            </p>
          </div>
        ))}
      </div>

      <h2 className={styles.sectionTitle}>Utilisateurs actifs — 30 derniers jours</h2>
      <div className={styles.chartCard}>
        <Sparkline data={DAILY_ACTIVE} ariaLabel="Utilisateurs actifs par jour sur 30 jours" />
      </div>
    </>
  );
}
