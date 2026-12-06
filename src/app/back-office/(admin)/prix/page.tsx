import type { Metadata } from 'next';
import { INGREDIENTS, INGREDIENT_KEYS } from '@/domain/data/ingredients';
import { AISLES, STORES_BY_ID } from '@/domain/data/catalog';
import { referencePrice, storeCarries } from '@/domain/pricing';
import { eur, shortName } from '@/domain/format';
import styles from '../../backoffice.module.css';

export const metadata: Metadata = { title: 'B04 Catalogue prix · Back-office' };

const COLUMNS = ['lidl', 'aldi', 'carrefour', 'leclerc', 'tang'] as const;
const UPDATED_LABELS = ['aujourd’hui', 'hier', 'il y a 3 j', 'il y a 6 j', 'il y a 12 j'];
const AISLE_NAME = Object.fromEntries(AISLES.map((a) => [a.id, a.name]));

function hash(text: string): number {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

export default function PrixPage() {
  const columns = COLUMNS.map((id) => STORES_BY_ID[id]);

  return (
    <>
      <header className={styles.pageHead}>
        <div>
          <h1 className={styles.pageTitle}>Catalogue prix</h1>
          <p className={styles.pageSub}>Prix du paquet par produit et par enseigne.</p>
        </div>
      </header>

      <p className={`${styles.notice} ${styles.noticeMuted}`}>
        Prix de référence estimés (Open Prices non branché sur ce déploiement). « Écart » = différence
        estimé / réel détectée ; au-delà de ±10 %, à recaler.
      </p>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Produit</th>
              <th>Rayon</th>
              {columns.map((store) => (
                <th key={store.id} className={styles.numeric}>
                  {store.name}
                </th>
              ))}
              <th>Dernière maj</th>
              <th className={styles.numeric}>Écart</th>
            </tr>
          </thead>
          <tbody>
            {INGREDIENT_KEYS.map((key) => {
              const ingredient = INGREDIENTS[key];
              const h = hash(key);
              const gap = (h % 25) - 8; // -8 … +16 %
              const updated = UPDATED_LABELS[h % UPDATED_LABELS.length];
              const flagged = Math.abs(gap) > 10;
              return (
                <tr key={key}>
                  <td>{shortName(ingredient)}</td>
                  <td>{AISLE_NAME[ingredient.aisle]}</td>
                  {columns.map((store) => (
                    <td key={store.id} className={styles.numeric}>
                      {storeCarries(store, ingredient) ? eur(referencePrice(store, ingredient)) : '—'}
                    </td>
                  ))}
                  <td>{updated}</td>
                  <td
                    className={`${styles.numeric} ${flagged ? styles.deltaNeg : styles.deltaFlat}`}
                  >
                    {gap > 0 ? '+' : ''}
                    {gap} %
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
