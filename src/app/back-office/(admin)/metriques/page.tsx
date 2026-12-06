import type { Metadata } from 'next';
import {
  AVG_BUDGET,
  BUDGET_RESPECT,
  COHORTS,
  CUISINE_RANKING,
  DAILY_ACTIVE,
  STORE_RANKING,
} from '../mock';
import { BarList, CohortGrid, LineChart } from '../charts';
import styles from '../../backoffice.module.css';

export const metadata: Metadata = { title: 'B06 Métriques · Back-office' };

export default function MetriquesPage() {
  return (
    <>
      <header className={styles.pageHead}>
        <div>
          <h1 className={styles.pageTitle}>Métriques</h1>
          <p className={styles.pageSub}>Tendances sur 30 jours et cohortes.</p>
        </div>
      </header>

      <p className={`${styles.notice} ${styles.noticeMuted}`}>Données de démonstration.</p>

      <div className={styles.chartGrid}>
        <div className={styles.chartCard}>
          <p className={styles.chartTitle}>Utilisateurs actifs / jour</p>
          <p className={styles.chartHint}>30 derniers jours</p>
          <LineChart data={DAILY_ACTIVE} ariaLabel="Utilisateurs actifs par jour" />
        </div>

        <div className={styles.chartCard}>
          <p className={styles.chartTitle}>Taux de respect du budget</p>
          <p className={styles.chartHint}>% de semaines terminées dans le budget</p>
          <LineChart data={BUDGET_RESPECT} ariaLabel="Taux de respect du budget" unit="%" />
        </div>

        <div className={styles.chartCard}>
          <p className={styles.chartTitle}>Budget hebdomadaire moyen</p>
          <p className={styles.chartHint}>En euros par semaine</p>
          <LineChart data={AVG_BUDGET} ariaLabel="Budget moyen par semaine" unit=" €" />
        </div>

        <div className={styles.chartCard}>
          <p className={styles.chartTitle}>Cuisines choisies</p>
          <p className={styles.chartHint}>Nombre de semaines sur la période</p>
          <BarList rows={CUISINE_RANKING.map((c) => ({ label: c.name, value: c.count, tint: c.tint }))} />
        </div>

        <div className={styles.chartCard}>
          <p className={styles.chartTitle}>Enseignes utilisées</p>
          <p className={styles.chartHint}>Magasin principal déclaré</p>
          <BarList rows={STORE_RANKING.map((s) => ({ label: s.name, value: s.count }))} />
        </div>
      </div>

      <h2 className={styles.sectionTitle}>Rétention par cohorte</h2>
      <CohortGrid cohorts={COHORTS} />
    </>
  );
}
