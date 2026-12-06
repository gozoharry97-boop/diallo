'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { saveCatalog } from './actions';
import styles from '../../backoffice.module.css';

export function CatalogEditor({
  kind,
  title,
  initial,
}: {
  kind: 'cuisines' | 'equipements';
  title: string;
  initial: string[];
}) {
  const [items, setItems] = useState(initial);
  const [draft, setDraft] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const rename = (index: number, value: string) =>
    setItems((list) => list.map((item, i) => (i === index ? value : item)));

  const remove = (index: number) => setItems((list) => list.filter((_, i) => i !== index));

  const add = () => {
    const value = draft.trim();
    if (!value) return;
    setItems((list) => [...list, value]);
    setDraft('');
  };

  const save = () => {
    const cleaned = items.map((s) => s.trim()).filter(Boolean);
    startTransition(async () => {
      const result = await saveCatalog({ kind, items: cleaned });
      setStatus(result.message);
    });
  };

  return (
    <section>
      <h2 className={styles.sectionTitle} style={{ marginTop: 0 }}>
        {title}
      </h2>
      <ul className={styles.editList}>
        {items.map((item, index) => (
          <li key={index} className={styles.editRow}>
            <input
              className={styles.input}
              value={item}
              aria-label={`${title} — ligne ${index + 1}`}
              onChange={(e) => rename(index, e.target.value)}
            />
            <button
              type="button"
              className={styles.iconButton}
              onClick={() => remove(index)}
              aria-label={`Supprimer ${item}`}
            >
              <Icon name="close" size={16} />
            </button>
          </li>
        ))}
        <li className={styles.editRow}>
          <input
            className={styles.input}
            value={draft}
            placeholder="Ajouter…"
            aria-label={`Ajouter dans ${title}`}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                add();
              }
            }}
          />
          <button type="button" className={styles.iconButton} onClick={add} aria-label="Ajouter">
            <Icon name="check" size={16} />
          </button>
        </li>
      </ul>
      <div className="mt-3" style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
        <Button variant="dark" onClick={save} disabled={isPending}>
          {isPending ? 'Enregistrement…' : 'Enregistrer'}
        </Button>
        {status && <span className={styles.pageSub}>{status}</span>}
      </div>
    </section>
  );
}
