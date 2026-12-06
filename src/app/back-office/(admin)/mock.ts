import 'server-only';
import { CUISINES } from '@/domain/data/catalog';
import type { Platform } from '@/domain/types';

/**
 * Données de démonstration du back-office. Déterministes (générateur à graine
 * fixe) : aucune lecture d'horloge ni d'aléatoire au rendu, donc les pages
 * restent statiques. À remplacer par les vraies sources (Supabase, analytics)
 * quand elles existeront.
 */

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function series(seed: number, count: number, min: number, max: number, trend = 0): number[] {
  const rand = mulberry32(seed);
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    const base = min + (max - min) * rand();
    const drift = trend * (i / count) * (max - min);
    out.push(Math.round(base + drift));
  }
  return out;
}

export interface Stat {
  label: string;
  value: string;
  delta: number | null;
  deltaLabel: string;
}

export const ADMIN_STATS: Stat[] = [
  { label: 'Actifs / jour', value: '1 284', delta: 4.2, deltaLabel: '+4,2 % vs. veille' },
  { label: 'Actifs / semaine', value: '6 910', delta: 2.1, deltaLabel: '+2,1 % vs. S-1' },
  { label: 'Actifs / mois', value: '21 450', delta: 8.7, deltaLabel: '+8,7 % vs. M-1' },
  { label: 'Semaines créées (7 j)', value: '3 127', delta: 1.4, deltaLabel: '+1,4 % vs. S-1' },
  { label: 'Conversion abonnement', value: '3,8 %', delta: -0.3, deltaLabel: '-0,3 pt vs. M-1' },
  { label: 'Écart prix estimé / réel', value: '+6,2 %', delta: 0, deltaLabel: 'stable, sous le seuil ±10 %' },
];

export const DAILY_ACTIVE = series(42, 30, 980, 1400, 0.25);
export const BUDGET_RESPECT = series(7, 30, 62, 84, 0.15);
export const AVG_BUDGET = series(99, 30, 23, 31, 0.05);

export const CUISINE_RANKING = CUISINES.slice(0, 7)
  .map((c, i) => ({ id: c.id, name: c.name, tint: c.tint, count: series(c.id.charCodeAt(0) + i, 1, 180, 920)[0] }))
  .sort((a, b) => b.count - a.count);

export const STORE_RANKING = [
  { name: 'Lidl', count: 2140 },
  { name: 'Carrefour', count: 1870 },
  { name: 'E.Leclerc', count: 1610 },
  { name: 'Aldi', count: 1120 },
  { name: 'Tang Frères', count: 760 },
  { name: 'Intermarché', count: 540 },
].sort((a, b) => b.count - a.count);

/** Rétention par cohorte : % d'utilisateurs encore actifs N semaines après l'arrivée. */
export const COHORTS = [
  { cohort: 'Sem. 40', retention: [100, 58, 41, 33, 28, 24] },
  { cohort: 'Sem. 41', retention: [100, 61, 44, 35, 29] },
  { cohort: 'Sem. 42', retention: [100, 55, 38, 30] },
  { cohort: 'Sem. 43', retention: [100, 63, 46] },
  { cohort: 'Sem. 44', retention: [100, 60] },
  { cohort: 'Sem. 45', retention: [100] },
];

export interface PendingVideo {
  id: string;
  platform: Platform;
  author: string;
  videoTitle: string;
  detectedRecipe: string;
  durationLabel: string;
  importedLabel: string;
  steps: number;
  matchedIngredients: number;
  extras: number;
}

export const MODERATION_QUEUE: PendingVideo[] = [
  { id: 'v1', platform: 'tiktok', author: '@cuisine.rapide', videoTitle: 'Poulet yassa express', detectedRecipe: 'Poulet yassa', durationLabel: '0:58', importedLabel: 'il y a 2 h', steps: 4, matchedIngredients: 7, extras: 1 },
  { id: 'v2', platform: 'youtube', author: 'Chef Maya', videoTitle: 'One pot pâtes tomates', detectedRecipe: 'Pâtes tomate & basilic', durationLabel: '6:12', importedLabel: 'il y a 5 h', steps: 3, matchedIngredients: 5, extras: 0 },
  { id: 'v3', platform: 'instagram', author: '@batchcooking', videoTitle: 'Dahl de lentilles corail', detectedRecipe: 'Dahl de lentilles', durationLabel: '1:24', importedLabel: 'hier', steps: 4, matchedIngredients: 8, extras: 2 },
  { id: 'v4', platform: 'tiktok', author: '@streetfoodfr', videoTitle: 'Bokit antillais', detectedRecipe: 'Bokit poulet', durationLabel: '0:47', importedLabel: 'hier', steps: 4, matchedIngredients: 6, extras: 3 },
  { id: 'v5', platform: 'youtube', author: 'Budget Kitchen', videoTitle: 'Riz cantonais maison', detectedRecipe: 'Riz cantonais', durationLabel: '8:03', importedLabel: 'il y a 2 j', steps: 3, matchedIngredients: 9, extras: 0 },
];

export interface PriceCatalogRow {
  key: string;
  name: string;
  aisle: string;
  updatedLabel: string;
  gapPct: number;
}
