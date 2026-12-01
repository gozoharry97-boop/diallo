import Link from 'next/link';
import { CUISINES_BY_ID, DAYS, MEALS_BY_ID } from '@/domain/data/catalog';
import { eur } from '@/domain/format';
import type { MealType, Recipe } from '@/domain/types';
import { Icon } from '../ui/Icon';
import { MealPhoto } from './MealPhoto';
import styles from './week.module.css';

export function CuisineBadge({ cuisine, size = 46 }: { cuisine: Recipe['cuisine']; size?: number }) {
  const c = CUISINES_BY_ID[cuisine];
  return (
    <span className={styles.cuisine} style={{ background: c.tint, width: size, height: size }} aria-hidden="true">
      {c.short}
    </span>
  );
}

interface Props {
  recipe: Recipe;
  meal: MealType;
  day: number;
  perPerson: number;
  cooked: boolean;
  newStamp?: boolean;
  /** Carte agrandie (hero du jour), photo 16/9. */
  hero?: boolean;
  onToggleCooked: () => void;
  onSwap: () => void;
}

/** Carte d'un repas : la carte ouvre la recette ; le rond coche « cuisiné » ; l'icône change le repas. */
export function MealCard({ recipe, meal, day, perPerson, cooked, newStamp = false, hero = false, onToggleCooked, onSwap }: Props) {
  const cuisine = CUISINES_BY_ID[recipe.cuisine];
  const mealLabel = MEALS_BY_ID[meal].name;
  // Le dîner garde la navigation jour précédent/suivant ; les autres repas ouvrent la recette seule.
  const href = meal === 'diner' ? `/recette?jour=${day}` : `/recette?id=${recipe.id}`;
  const id = `repas-${meal}-${day}`;
  return (
    <li>
      <article className={`${styles.meal} ${hero ? styles.mealHero : ''} ${cooked ? styles.mealCooked : ''}`} aria-labelledby={id}>
        <div className={styles.mealMain}>
          <MealPhoto meal={meal} ratio={hero ? '16/9' : '4/3'} iconSize={hero ? 48 : 30} />
          <div className="grow">
            <p className={styles.day}>{mealLabel} · {cuisine.name}</p>
            <h3 id={id} className={styles.mealName}>
              <Link href={href} className={styles.stretch}>{recipe.name}</Link>
            </h3>
            <p className={styles.meta}>
              <span className={styles.metaTime}><Icon name="clock" size={14} />{recipe.minutes} min</span>
              <span>{eur(perPerson)} la part</span>
              {recipe.spicy && <span>Pimenté</span>}
              {recipe.source && <span>Vidéo</span>}
              {newStamp && <span className={styles.stamp}>Nouveau tampon</span>}
            </p>
          </div>
          <div className={`${styles.mealControls} ${styles.lift}`}>
            <button
              type="button"
              className={styles.cookToggle}
              aria-pressed={cooked}
              aria-label={cooked ? `${recipe.name} : cuisiné` : `Je l’ai cuisiné : ${recipe.name}`}
              onClick={onToggleCooked}
            >
              {cooked && <Icon name="check" size={20} strokeWidth={2.6} />}
            </button>
            <button
              type="button"
              className={styles.actionIcon}
              aria-label={`Changer ce repas : ${mealLabel.toLowerCase()} de ${DAYS[day].toLowerCase()}`}
              onClick={onSwap}
            >
              <Icon name="swap" />
            </button>
          </div>
        </div>
      </article>
    </li>
  );
}
