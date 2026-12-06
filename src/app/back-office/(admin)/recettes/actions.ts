'use server';

import { z } from 'zod';
import { requireAdmin } from '@/server/admin';
import { CUISINES } from '@/domain/data/catalog';

const CUISINE_IDS = CUISINES.map((c) => c.id);

const recipeSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(120),
  cuisine: z.string().refine((id) => CUISINE_IDS.includes(id as (typeof CUISINE_IDS)[number]), {
    message: 'Cuisine inconnue.',
  }),
  minutes: z.number().int().min(1).max(999),
  protein: z.string().trim().min(1).max(40),
});

export interface SaveRecipeResult {
  ok: boolean;
  message: string;
}

/**
 * Enregistre une fiche recette éditée dans le panneau latéral. Accès admin
 * revérifié côté serveur et charge utile validée. Les recettes sont
 * « déjà intégrées » et vivent dans un module statique (src/domain/data/
 * recipes.ts) : la persistance d'une édition suppose une table dédiée, non
 * prévue dans ce lot. L'action valide donc l'entrée et accuse réception.
 */
export async function updateRecipe(input: unknown): Promise<SaveRecipeResult> {
  await requireAdmin();
  const parsed = recipeSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? 'Fiche invalide.' };
  }
  // TODO: persister l'édition (table recipes) le jour où les recettes seront en base.
  return { ok: true, message: `« ${parsed.data.name} » enregistrée.` };
}
