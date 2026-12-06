import type { Metadata } from 'next';
import { CUISINES } from '@/domain/data/catalog';
import { EQUIPMENT } from '@/domain/equipment';
import { CatalogEditor } from './CatalogEditor';
import styles from '../../backoffice.module.css';

export const metadata: Metadata = { title: 'B03 Cuisines & équipements · Back-office' };

export default function CuisinesPage() {
  return (
    <>
      <header className={styles.pageHead}>
        <div>
          <h1 className={styles.pageTitle}>Cuisines &amp; équipements</h1>
          <p className={styles.pageSub}>Listes de référence utilisées dans l&apos;app.</p>
        </div>
      </header>

      <p className={`${styles.notice} ${styles.noticeMuted}`}>
        Édition de démonstration : les modifications sont validées côté serveur mais pas encore
        persistées.
      </p>

      <div className={styles.twoCol}>
        <CatalogEditor
          kind="cuisines"
          title="Cuisines"
          initial={CUISINES.map((c) => c.name)}
        />
        <CatalogEditor
          kind="equipements"
          title="Équipements"
          initial={EQUIPMENT.map((e) => e.name)}
        />
      </div>
    </>
  );
}
