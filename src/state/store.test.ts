import { describe, expect, it } from 'vitest';
import { EQUIPMENT, MEAL_TYPES, orderMeals } from '@/domain/data/catalog';
import type { Profile } from '@/domain/types';
import {
  cookedKey,
  emptyPlans,
  initialState,
  migrateV1toV2,
  plannedMeals,
  reducer,
  type AppState,
  type Plans,
} from './store';

const PROFILE: Profile = {
  store: 'lidl', extras: [], people: 1, dinners: 5, budget: 25,
  diet: 'omni', exclusions: [], cuisines: [], maxMinutes: 45,
  meals: ['diner'], equipment: ['plaque'], showNutrition: false,
};

describe('fondations repas et équipements', () => {
  it('l’ordre canonique des repas est matin → midi → soir', () => {
    expect(MEAL_TYPES).toEqual(['petitdej', 'dejeuner', 'diner']);
    expect(orderMeals(['diner', 'petitdej'])).toEqual(['petitdej', 'diner']);
    expect(plannedMeals({ meals: ['diner', 'dejeuner'] })).toEqual(['dejeuner', 'diner']);
  });

  it('il y a exactement 6 équipements, plaque en tête', () => {
    expect(EQUIPMENT).toHaveLength(6);
    expect(EQUIPMENT[0].id).toBe('plaque');
  });
});

describe('store : plan par repas', () => {
  it('start pose les plans et remet la semaine à zéro', () => {
    const plans: Plans = { ...emptyPlans(), diner: ['a', 'b'] };
    const s = reducer({ ...initialState('2026-12-01'), cooked: { 'diner:0': true } }, { type: 'start', profile: PROFILE, plans });
    expect(s.plans.diner).toEqual(['a', 'b']);
    expect(s.cooked).toEqual({});
    expect(s.profile).toBe(PROFILE);
  });

  it('toggleCooked est indexé par « repas:jour »', () => {
    let s = initialState('2026-12-01');
    s = reducer(s, { type: 'toggleCooked', meal: 'petitdej', day: 2 });
    expect(s.cooked[cookedKey('petitdej', 2)]).toBe(true);
    expect(s.cooked['diner:2']).toBeUndefined();
    s = reducer(s, { type: 'toggleCooked', meal: 'petitdej', day: 2 });
    expect(s.cooked[cookedKey('petitdej', 2)]).toBe(false);
  });

  it('swap remplace la recette du bon repas et décoche ce jour', () => {
    const base: AppState = { ...initialState('2026-12-01'), plans: { ...emptyPlans(), diner: ['a', 'b', 'c'] }, cooked: { 'diner:1': true } };
    const s = reducer(base, { type: 'swap', meal: 'diner', day: 1, recipeId: 'z' });
    expect(s.plans.diner).toEqual(['a', 'z', 'c']);
    expect(s.cooked['diner:1']).toBe(false);
  });

  it('patchProfile applique une préférence sans toucher aux plans ni aux coches', () => {
    const base: AppState = { ...initialState('2026-12-01'), profile: PROFILE, plans: { ...emptyPlans(), diner: ['a'] }, cooked: { 'diner:0': true } };
    const s = reducer(base, { type: 'patchProfile', patch: { showNutrition: true } });
    expect(s.profile?.showNutrition).toBe(true);
    expect(s.plans.diner).toEqual(['a']);
    expect(s.cooked['diner:0']).toBe(true);
  });
});

describe('store : migration v1 → v2', () => {
  it('convertit le plan de dîners et les coches par jour', () => {
    const migrated = migrateV1toV2({
      version: 1,
      profile: { store: 'lidl', extras: [], people: 2, dinners: 4, budget: 30, diet: 'omni', exclusions: [], cuisines: [], maxMinutes: 45 },
      plan: ['r1', 'r2', 'r3', 'r4'],
      cooked: { 0: true, 2: false },
      pantry: { riz: true },
    });
    expect(migrated.version).toBe(2);
    expect(migrated.plans.diner).toEqual(['r1', 'r2', 'r3', 'r4']);
    expect(migrated.plans.petitdej).toEqual([]);
    expect(migrated.cooked).toEqual({ 'diner:0': true });
    expect(migrated.profile?.meals).toEqual(['diner']);
    expect(migrated.profile?.equipment).toEqual(['plaque']);
    expect(migrated.profile?.showNutrition).toBe(false);
    expect(migrated.pantry).toEqual({ riz: true });
  });
});
