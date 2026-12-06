import type { Recipe } from './types';

/**
 * Équipements de cuisine (Chantier 2 « Votre cuisine »). Liste de 6, comme le
 * brief : Plaque, Four, Micro-ondes, Cocotte-minute, Blender, Air fryer.
 */
export type EquipmentId = 'plaque' | 'four' | 'microonde' | 'cocotte' | 'blender' | 'airfryer';

export interface Equipment {
  id: EquipmentId;
  name: string;
}

export const EQUIPMENT: readonly Equipment[] = [
  { id: 'plaque', name: 'Plaque' },
  { id: 'four', name: 'Four' },
  { id: 'microonde', name: 'Micro-ondes' },
  { id: 'cocotte', name: 'Cocotte-minute' },
  { id: 'blender', name: 'Blender' },
  { id: 'airfryer', name: 'Air fryer' },
];

export const EQUIPMENT_BY_ID = Object.fromEntries(EQUIPMENT.map((e) => [e.id, e])) as Record<EquipmentId, Equipment>;

/** Indices de détection à partir du texte des étapes (heuristique, sans IA). */
const PATTERNS: Record<Exclude<EquipmentId, 'plaque'>, RegExp> = {
  four: /enfourne|\bfour\b|gratin|\bà\s?\d{2,3}\s?°|180\s?°|190\s?°|200\s?°|210\s?°|220\s?°/i,
  microonde: /micro-?ondes?/i,
  cocotte: /cocotte|autocuiseur/i,
  blender: /\bmixe|\bmixer\b|blender|mouline|réduis en purée/i,
  airfryer: /air\s?fryer|friteuse à air/i,
};

const STOVETOP = /poêl|fais revenir|fais suer|fais chauffer|fais cuire|cuis .*(?:eau|poêle|feu)|mijote|saisis|fais fondre|fais dorer|porte à ébullition|fais bouillir/i;

/**
 * Équipements qu'une recette suppose, déduits de ses étapes. Heuristique
 * destinée au filtre du back-office et au garde-fou « Votre cuisine » ; les
 * données des recettes ne sont pas modifiées.
 */
export function requiredEquipment(recipe: Pick<Recipe, 'steps'>): EquipmentId[] {
  const text = recipe.steps.join(' \n ');
  const found = new Set<EquipmentId>();
  for (const [id, pattern] of Object.entries(PATTERNS) as [Exclude<EquipmentId, 'plaque'>, RegExp][]) {
    if (pattern.test(text)) found.add(id);
  }
  if (STOVETOP.test(text)) found.add('plaque');
  // À défaut d'indice, on suppose au moins une plaque (cas le plus courant).
  if (found.size === 0) found.add('plaque');
  return EQUIPMENT.filter((e) => found.has(e.id)).map((e) => e.id);
}
