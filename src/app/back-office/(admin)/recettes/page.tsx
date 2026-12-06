import type { Metadata } from 'next';
import { RECIPES } from '@/domain/data/recipes';
import { INGREDIENTS, type IngredientKey } from '@/domain/data/ingredients';
import { requiredEquipment } from '@/domain/equipment';
import { formatQuantity, shortName } from '@/domain/format';
import { RecipesAdmin, type AdminRecipe } from './RecipesAdmin';
import styles from '../../backoffice.module.css';

export const metadata: Metadata = { title: 'B02 Recettes · Back-office' };

/** Projection sérialisable des recettes intégrées, pour le composant client. */
function toAdminRecipe(): AdminRecipe[] {
  return RECIPES.map((recipe) => ({
    id: recipe.id,
    name: recipe.name,
    cuisine: recipe.cuisine,
    minutes: recipe.minutes,
    protein: recipe.protein,
    imported: Boolean(recipe.source),
    equipment: requiredEquipment(recipe),
    steps: recipe.steps,
    ingredients: (Object.entries(recipe.ingredients) as [IngredientKey, number | undefined][])
      .filter((entry): entry is [IngredientKey, number] => entry[1] != null)
      .map(([key, qty]) => ({
        name: shortName(INGREDIENTS[key]),
        quantity: formatQuantity(qty, INGREDIENTS[key]),
      })),
  }));
}

export default function RecettesPage() {
  return (
    <>
      <header className={styles.pageHead}>
        <div>
          <h1 className={styles.pageTitle}>Recettes</h1>
          <p className={styles.pageSub}>{RECIPES.length} recettes intégrées.</p>
        </div>
      </header>

      <RecipesAdmin recipes={toAdminRecipe()} />
    </>
  );
}
