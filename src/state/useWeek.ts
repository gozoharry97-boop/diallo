'use client';

import { useMemo } from 'react';
import { RECIPES_BY_ID } from '@/domain/data/recipes';
import { zeroWasteChallenge, type Challenge } from '@/domain/game';
import { dinnerValue, generateWeek, planCost, type PlanCost } from '@/domain/planner';
import type { BestPrices, MealType, Pantry, Profile, Recipe } from '@/domain/types';
import { emptyPlans, plannedMeals, useAppState, type AppState, type Plans } from './store';
import { usePrices } from './usePrices';

export function resolveRecipe(state: Pick<AppState, 'customRecipes'>, id: string): Recipe | undefined {
  return state.customRecipes[id] ?? RECIPES_BY_ID[id];
}

/**
 * Compose une nouvelle semaine pour chaque repas planifié, chacun sous une part égale du budget.
 * Note (fondations v3) : tous les repas puisent dans le même pool de recettes ; le filtrage par
 * moment du repas (petit-déj ≠ pot-au-feu) attend le marquage des recettes, hors de ce lot.
 */
export function composeWeek(profile: Profile, pantry: Pantry, prices: BestPrices): Plans {
  const meals = plannedMeals(profile);
  const plans = emptyPlans();
  const share = profile.budget / Math.max(1, meals.length);
  for (const meal of meals) {
    plans[meal] = generateWeek({ profile, pantry, prices, budget: share }).map((r) => r.id);
  }
  return plans;
}

export interface WeekView {
  /** Repas planifiés, dans l'ordre canonique. */
  meals: MealType[];
  /** Recettes résolues par repas (indexées par jour). */
  mealPlans: Record<MealType, Recipe[]>;
  /** Coût utilisé par chaque recette (repas → jour → €). */
  mealValues: Record<MealType, number[]>;
  /** Somme des coûts par repas, pour les sous-totaux du budget. */
  mealSubtotals: Record<MealType, number>;
  /** Repas primaire (dîner), conservé pour les écrans v2. */
  week: Recipe[];
  cost: PlanCost;
  /** Coût réellement utilisé par chaque dîner (jour → €). */
  dinnerValues: number[];
  /** Paquets entamés : différence entre le total et la somme des repas. */
  openedPacks: number;
  overBudget: boolean;
  margin: number;
  challenge: Challenge | null;
  challengeDone: number;
  /** Dîners cuisinés (compat v2). */
  cookedCount: number;
  /** Recettes planifiées, tous repas confondus. */
  plannedCount: number;
  /** Recettes cuisinées, tous repas confondus. */
  totalCooked: number;
}

/** Vue calculée de la semaine en cours : plans par repas, coût, sous-totaux, défi, avancement. */
export function useWeek() {
  const store = useAppState();
  const { state } = store;
  const { prices, live } = usePrices(state.profile);

  const view = useMemo<WeekView | null>(() => {
    const profile = state.profile;
    if (!profile) return null;
    const meals = plannedMeals(profile);
    const resolveList = (ids: string[]) => ids.map((id) => resolveRecipe(state, id)).filter((r): r is Recipe => Boolean(r));

    const mealPlans: Record<MealType, Recipe[]> = { petitdej: [], dejeuner: [], diner: [] };
    const mealValues: Record<MealType, number[]> = { petitdej: [], dejeuner: [], diner: [] };
    const mealSubtotals: Record<MealType, number> = { petitdej: 0, dejeuner: 0, diner: 0 };
    for (const meal of meals) {
      const recipes = resolveList(state.plans[meal] ?? []);
      mealPlans[meal] = recipes;
      mealValues[meal] = recipes.map((r) => dinnerValue(r, profile.people, prices));
      mealSubtotals[meal] = mealValues[meal].reduce((a, b) => a + b, 0);
    }

    const allRecipes = meals.flatMap((m) => mealPlans[m]);
    const listOnly = resolveList(state.listOnlyRecipes);
    const cost = planCost([...allRecipes, ...listOnly], profile.people, state.pantry, prices);
    const used = meals.reduce((sum, m) => sum + mealSubtotals[m], 0) + listOnly.reduce((a, r) => a + dinnerValue(r, profile.people, prices), 0);

    const week = mealPlans.diner;
    const dinnerValues = mealValues.diner;
    const challenge = zeroWasteChallenge(week, cost.lines, state.pantry);
    const isCooked = (meal: MealType, day: number) => Boolean(state.cooked[`${meal}:${day}`]);

    return {
      meals,
      mealPlans,
      mealValues,
      mealSubtotals,
      week,
      cost,
      dinnerValues,
      openedPacks: Math.max(0, Math.round((cost.total + cost.pantrySaved - used) * 100) / 100),
      overBudget: cost.total > profile.budget,
      margin: Math.round((profile.budget - cost.total) * 100) / 100,
      challenge,
      challengeDone: challenge ? challenge.days.filter((d) => isCooked('diner', d)).length : 0,
      cookedCount: week.filter((_, i) => isCooked('diner', i)).length,
      plannedCount: allRecipes.length,
      totalCooked: meals.reduce((sum, m) => sum + mealPlans[m].filter((_, i) => isCooked(m, i)).length, 0),
    };
  }, [state, prices]);

  return { ...store, prices, livePrices: live, view };
}
