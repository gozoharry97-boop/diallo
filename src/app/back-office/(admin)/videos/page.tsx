import type { Metadata } from 'next';
import { MODERATION_QUEUE } from '../mock';
import { ModerationQueue } from './ModerationQueue';
import styles from '../../backoffice.module.css';

export const metadata: Metadata = { title: 'B05 Vidéos à modérer · Back-office' };

export default function VideosPage() {
  return (
    <>
      <header className={styles.pageHead}>
        <div>
          <h1 className={styles.pageTitle}>Vidéos à modérer</h1>
          <p className={styles.pageSub}>
            Recettes extraites automatiquement, en attente de validation.
          </p>
        </div>
      </header>

      <p className={`${styles.notice} ${styles.noticeMuted}`}>
        File de démonstration. Chaque décision est revérifiée côté serveur.
      </p>

      <ModerationQueue initial={MODERATION_QUEUE} />
    </>
  );
}
