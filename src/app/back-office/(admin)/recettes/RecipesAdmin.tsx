'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { DishArt } from '@/components/week/DishArt';
import { CUISINES, CUISINES_BY_ID } from '@/domain/data/catalog';
import { EQUIPMENT, EQUIPMENT_BY_ID, type EquipmentId } from '@/domain/equipment';
import type { CuisineId } from '@/domain/types';
import { updateRecipe } from './actions';
import styles from '../../backoffice.module.css';

export interface AdminRecipe {
  id: string;
  name: string;
  cuisine: CuisineId;
  minutes: number;
  protein: string;
  imported: boolean;
  equipment: EquipmentId[];
  steps: string[];
  ingredients: { name: string; quantity: string }[];
}

type SortKey = 'name' | 'cuisine' | 'minutes';

export function RecipesAdmin({ recipes }: { recipes: AdminRecipe[] }) {
  const [rows, setRows] = useState(recipes);
  const [search, setSearch] = useState('');
  const [cuisine, setCuisine] = useState<'all' | CuisineId>('all');
  const [equipment, setEquipment] = useState<'all' | EquipmentId>('all');
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'name', dir: 1 });
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = rows.filter((r) => {
      if (term && !r.name.toLowerCase().includes(term)) return false;
      if (cuisine !== 'all' && r.cuisine !== cuisine) return false;
      if (equipment !== 'all' && !r.equipment.includes(equipment)) return false;
      return true;
    });
    const { key, dir } = sort;
    return [...list].sort((a, b) => {
      if (key === 'minutes') return (a.minutes - b.minutes) * dir;
      const av = key === 'cuisine' ? CUISINES_BY_ID[a.cuisine].name : a.name;
      const bv = key === 'cuisine' ? CUISINES_BY_ID[b.cuisine].name : b.name;
      return av.localeCompare(bv, 'fr') * dir;
    });
  }, [rows, search, cuisine, equipment, sort]);

  const selected = rows.find((r) => r.id === selectedId) ?? null;

  const toggleSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: 1 }));

  const ariaSort = (key: SortKey): 'ascending' | 'descending' | undefined =>
    sort.key === key ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined;

  return (
    <>
      <div className={styles.filterBar}>
        <input
          className={`${styles.input} ${styles.searchInput}`}
          type="search"
          placeholder="Rechercher une recette…"
          value={search}
          aria-label="Rechercher une recette"
          onChange={(e) => setSearch(e.target.value)}
        />
        <label className={styles.field}>
          Cuisine
          <select
            className={styles.select}
            value={cuisine}
            onChange={(e) => setCuisine(e.target.value as 'all' | CuisineId)}
          >
            <option value="all">Toutes</option>
            {CUISINES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          Équipement nécessaire
          <select
            className={styles.select}
            value={equipment}
            onChange={(e) => setEquipment(e.target.value as 'all' | EquipmentId)}
          >
            <option value="all">Tous</option>
            {EQUIPMENT.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </label>
        <span className={styles.resultCount}>
          {filtered.length} / {rows.length}
        </span>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th aria-sort={ariaSort('name')}>
                <button type="button" className={styles.sortButton} onClick={() => toggleSort('name')}>
                  Recette <Icon name="chevronDown" size={12} />
                </button>
              </th>
              <th aria-sort={ariaSort('cuisine')}>
                <button type="button" className={styles.sortButton} onClick={() => toggleSort('cuisine')}>
                  Cuisine <Icon name="chevronDown" size={12} />
                </button>
              </th>
              <th aria-sort={ariaSort('minutes')} className={styles.numeric}>
                <button type="button" className={styles.sortButton} onClick={() => toggleSort('minutes')}>
                  Minutes <Icon name="chevronDown" size={12} />
                </button>
              </th>
              <th>Équipement</th>
              <th className={styles.numeric}>Ingr.</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id} className={r.id === selectedId ? styles.rowActive : undefined}>
                <td>
                  <button type="button" className={styles.rowButton} onClick={() => setSelectedId(r.id)}>
                    {r.name}
                  </button>
                  {r.imported && <span className={styles.tag}>importée</span>}
                </td>
                <td>
                  <span className={styles.pill}>
                    <span className={styles.tintDot} style={{ background: CUISINES_BY_ID[r.cuisine].tint }} />
                    {CUISINES_BY_ID[r.cuisine].name}
                  </span>
                </td>
                <td className={styles.numeric}>{r.minutes}</td>
                <td>
                  {r.equipment.map((id) => (
                    <span key={id} className={styles.tag}>
                      {EQUIPMENT_BY_ID[id].name}
                    </span>
                  ))}
                </td>
                <td className={styles.numeric}>{r.ingredients.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <RecipeDrawer
          key={selected.id}
          recipe={selected}
          onClose={() => setSelectedId(null)}
          onSaved={(patch) =>
            setRows((list) => list.map((r) => (r.id === patch.id ? { ...r, ...patch } : r)))
          }
        />
      )}
    </>
  );
}

function RecipeDrawer({
  recipe,
  onClose,
  onSaved,
}: {
  recipe: AdminRecipe;
  onClose: () => void;
  onSaved: (patch: Pick<AdminRecipe, 'id' | 'name' | 'cuisine' | 'minutes' | 'protein'>) => void;
}) {
  const [name, setName] = useState(recipe.name);
  const [cuisine, setCuisine] = useState<CuisineId>(recipe.cuisine);
  const [minutes, setMinutes] = useState(String(recipe.minutes));
  const [protein, setProtein] = useState(recipe.protein);
  const [status, setStatus] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const save = () => {
    const patch = { id: recipe.id, name, cuisine, minutes: Number(minutes), protein };
    startTransition(async () => {
      const result = await updateRecipe(patch);
      setStatus(result.message);
      if (result.ok) onSaved(patch);
    });
  };

  return (
    <div className={styles.drawerBackdrop} onClick={onClose}>
      <aside
        className={styles.drawer}
        role="dialog"
        aria-modal="true"
        aria-label={`Éditer ${recipe.name}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.drawerHead}>
          <div className={styles.drawerThumb}>
            <DishArt recipe={{ id: recipe.id, cuisine }} size={56} />
            <div>
              <strong>{name || 'Sans nom'}</strong>
              <p className={styles.pageSub}>Fiche recette</p>
            </div>
          </div>
          <button type="button" className={styles.iconButton} onClick={onClose} aria-label="Fermer">
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className={styles.formRow}>
          <label className={styles.formLabel} htmlFor="r-name">
            Nom
          </label>
          <input id="r-name" className={styles.input} value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        <div className={styles.formRow}>
          <label className={styles.formLabel} htmlFor="r-cuisine">
            Cuisine
          </label>
          <select
            id="r-cuisine"
            className={styles.select}
            value={cuisine}
            onChange={(e) => setCuisine(e.target.value as CuisineId)}
          >
            {CUISINES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.formRow}>
          <label className={styles.formLabel} htmlFor="r-minutes">
            Temps (minutes)
          </label>
          <input
            id="r-minutes"
            className={styles.input}
            type="number"
            min={1}
            max={999}
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
          />
        </div>

        <div className={styles.formRow}>
          <label className={styles.formLabel} htmlFor="r-protein">
            Protéine principale
          </label>
          <input
            id="r-protein"
            className={styles.input}
            value={protein}
            onChange={(e) => setProtein(e.target.value)}
          />
        </div>

        <div>
          <p className={styles.formLabel}>Équipement nécessaire</p>
          <div className="mt-1">
            {recipe.equipment.map((id) => (
              <span key={id} className={styles.tag}>
                {EQUIPMENT_BY_ID[id].name}
              </span>
            ))}
          </div>
        </div>

        <div>
          <p className={styles.formLabel}>Ingrédients (par personne)</p>
          <ul className="mt-1" style={{ margin: 0, paddingLeft: '1.1rem' }}>
            {recipe.ingredients.map((ing, i) => (
              <li key={i}>
                {ing.name} — {ing.quantity}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className={styles.formLabel}>Étapes</p>
          <ol className="mt-1" style={{ margin: 0, paddingLeft: '1.1rem' }}>
            {recipe.steps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>

        <div className={styles.drawerActions}>
          <Button variant="dark" onClick={save} disabled={isPending}>
            {isPending ? 'Enregistrement…' : 'Enregistrer'}
          </Button>
          <Button variant="outline" onClick={onClose}>
            Fermer
          </Button>
          {status && <span className={styles.pageSub} style={{ alignSelf: 'center' }}>{status}</span>}
        </div>
      </aside>
    </div>
  );
}
