import { CUISINES_BY_ID } from '@/domain/data/catalog';
import type { Recipe } from '@/domain/types';
import { DishArt } from './DishArt';
import styles from './week.module.css';

type Aspect = '16/9' | '4/3' | 'square';

/**
 * Emplacement photo d'un repas (v3) : fond neutre teinté par cuisine, pictogramme
 * vectoriel en repli (pas de photo réelle disponible pour l'instant, jamais d'IA).
 * Affiche le crédit de l'auteur dès qu'une vraie photo (`recipe.photoCredit`) existe.
 */
export function PhotoFrame({ recipe, aspect = '4/3', rounded = true }: { recipe: Pick<Recipe, 'id' | 'name' | 'cuisine' | 'photoCredit'>; aspect?: Aspect; rounded?: boolean }) {
  const cuisine = CUISINES_BY_ID[recipe.cuisine];
  return (
    <figure className={styles.photoFrame}>
      <div
        className={styles.photoBox}
        data-rounded={rounded}
        role="img"
        aria-label={`Photo : ${recipe.name}`}
        style={{ aspectRatio: aspect === 'square' ? '1 / 1' : aspect, background: cuisine.tint }}
      >
        <DishArt recipe={recipe} size={64} bare />
      </div>
      {recipe.photoCredit && (
        <figcaption className={styles.photoCredit}>
          Photo : {recipe.photoCredit.url ? <a href={recipe.photoCredit.url}>{recipe.photoCredit.author}</a> : recipe.photoCredit.author} · {recipe.photoCredit.source}
        </figcaption>
      )}
    </figure>
  );
}
