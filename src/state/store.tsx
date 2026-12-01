'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useSyncExternalStore } from 'react';
import type { IngredientKey } from '@/domain/data/ingredients';
import { MEAL_TYPES } from '@/domain/data/catalog';
import { weekStartOf } from '@/domain/dates';
import type { MealType, Pantry, Profile, Recipe, WeekRecord } from '@/domain/types';

/** Un import vidéo réussi, gardé pour l'historique « Mes derniers imports ». */
export interface ImportRecord {
  id: string;
  recipe: Recipe;
  guessed: string[];
  importedAt: string;
  addedTo: 'week' | 'list' | null;
}

/** Plan de la semaine : pour chaque repas planifié, les identifiants du lundi au dernier jour. */
export type Plans = Record<MealType, string[]>;

/** Compte utilisateur. En P1 il reste local à l'appareil (connexion par lien e-mail en P2). */
export interface Account {
  firstName: string;
  email?: string;
}

export interface AppState {
  version: 2;
  profile: Profile | null;
  /** Réglages à appliquer à la semaine suivante. */
  pendingProfile: Profile | null;
  weekStart: string;
  /** Plan par repas. `plans.diner` est le repas primaire (comportement historique). */
  plans: Plans;
  /** Recettes importées utilisables dans le plan. */
  customRecipes: Record<string, Recipe>;
  /** Ingrédients ajoutés à la liste sans changer la semaine (imports « liste seule »). */
  listOnlyRecipes: string[];
  pantry: Pantry;
  checked: Partial<Record<IngredientKey, boolean>>;
  /** Repas cuisinés, indexés par « repas:jour » (ex. « diner:0 »). */
  cooked: Record<string, boolean>;
  history: WeekRecord[];
  imports: ImportRecord[];
  /** Compte local, ou null si l'utilisateur n'en a pas encore créé. */
  account: Account | null;
  /** L'invitation à créer un compte (bandeau Ma semaine) a été fermée. */
  accountBannerDismissed: boolean;
}

const STORAGE_KEY = 'diallo:v1';

export const DEFAULT_PROFILE: Profile = {
  store: 'lidl', extras: [], people: 1, dinners: 5, budget: 25,
  diet: 'omni', exclusions: [], cuisines: [], maxMinutes: 45,
  meals: ['diner'], equipment: ['plaque'], showNutrition: false,
};

/** Clé d'un repas cuisiné. */
export const cookedKey = (meal: MealType, day: number): string => `${meal}:${day}`;

/** Plan vide pour tous les repas. */
export const emptyPlans = (): Plans => ({ petitdej: [], dejeuner: [], diner: [] });

/** `weekStart` vide côté serveur : la date du jour n'est lue que sur l'appareil. */
export const initialState = (weekStart = weekStartOf()): AppState => ({
  version: 2,
  profile: null,
  pendingProfile: null,
  weekStart,
  plans: emptyPlans(),
  customRecipes: {},
  listOnlyRecipes: [],
  pantry: {},
  checked: {},
  cooked: {},
  history: [],
  imports: [],
  account: null,
  accountBannerDismissed: false,
});

export type Action =
  | { type: 'hydrate'; state: AppState }
  | { type: 'start'; profile: Profile; plans: Plans }
  | { type: 'setPlan'; plans: Plans }
  | { type: 'restore'; state: AppState }
  | { type: 'swap'; meal: MealType; day: number; recipeId: string }
  | { type: 'toggleCooked'; meal: MealType; day: number }
  | { type: 'toggleChecked'; key: IngredientKey }
  | { type: 'setPantry'; key: IngredientKey; value: number | true | null }
  | { type: 'saveProfile'; profile: Profile; applyNow: boolean; plans?: Plans }
  | { type: 'patchProfile'; patch: Partial<Profile> }
  | { type: 'finishWeek'; record: WeekRecord; pantry: Pantry; profile: Profile; plans: Plans }
  | { type: 'saveImport'; record: ImportRecord }
  | { type: 'useImport'; id: string; target: { meal: MealType; day: number } | null }
  | { type: 'setAccount'; account: Account | null }
  | { type: 'dismissAccountBanner' }
  | { type: 'reset' };

/** Nouvelle semaine : coches, repas cuisinés et imports « liste seule » remis à zéro. */
const freshWeek = { checked: {}, cooked: {}, listOnlyRecipes: [] as string[] };

/** Remplace la recette d'un jour pour un repas donné. */
function replaceInPlan(plans: Plans, meal: MealType, day: number, recipeId: string): Plans {
  return { ...plans, [meal]: plans[meal].map((id, i) => (i === day ? recipeId : id)) };
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'hydrate':
    case 'restore':
      return action.state;
    case 'start':
      return { ...state, profile: action.profile, pendingProfile: null, plans: action.plans, weekStart: weekStartOf(), ...freshWeek };
    case 'setPlan':
      return { ...state, plans: action.plans, ...freshWeek };
    case 'swap': {
      const plans = replaceInPlan(state.plans, action.meal, action.day, action.recipeId);
      const key = cookedKey(action.meal, action.day);
      return { ...state, plans, cooked: { ...state.cooked, [key]: false } };
    }
    case 'toggleCooked': {
      const key = cookedKey(action.meal, action.day);
      return { ...state, cooked: { ...state.cooked, [key]: !state.cooked[key] } };
    }
    case 'toggleChecked':
      return { ...state, checked: { ...state.checked, [action.key]: !state.checked[action.key] } };
    case 'setPantry': {
      const pantry = { ...state.pantry };
      if (action.value === null) delete pantry[action.key];
      else pantry[action.key] = action.value;
      return { ...state, pantry };
    }
    case 'saveProfile':
      return action.applyNow
        ? { ...state, profile: action.profile, pendingProfile: null, plans: action.plans ?? state.plans, ...freshWeek }
        : { ...state, pendingProfile: action.profile };
    case 'patchProfile':
      // Préférences d'affichage : appliquées sans recomposer la semaine ni perdre les coches.
      return {
        ...state,
        profile: state.profile ? { ...state.profile, ...action.patch } : state.profile,
        pendingProfile: state.pendingProfile ? { ...state.pendingProfile, ...action.patch } : state.pendingProfile,
      };
    case 'finishWeek':
      return {
        ...state,
        history: [...state.history, action.record].slice(-52),
        pantry: action.pantry,
        profile: action.profile,
        pendingProfile: null,
        plans: action.plans,
        weekStart: weekStartOf(),
        ...freshWeek,
      };
    case 'saveImport':
      return {
        ...state,
        imports: [action.record, ...state.imports.filter((i) => i.id !== action.record.id)].slice(0, 20),
        customRecipes: { ...state.customRecipes, [action.record.id]: action.record.recipe },
      };
    case 'useImport': {
      const imports = state.imports.map((i) => (i.id === action.id ? { ...i, addedTo: action.target === null ? ('list' as const) : ('week' as const) } : i));
      if (action.target === null) return { ...state, imports, listOnlyRecipes: [...new Set([...state.listOnlyRecipes, action.id])] };
      const { meal, day } = action.target;
      const plans = replaceInPlan(state.plans, meal, day, action.id);
      return { ...state, imports, plans, cooked: { ...state.cooked, [cookedKey(meal, day)]: false } };
    }
    case 'setAccount':
      return { ...state, account: action.account };
    case 'dismissAccountBanner':
      return { ...state, accountBannerDismissed: true };
    case 'reset':
      return initialState();
  }
}

/** État v1 (un seul plan de dîners, coches par index de jour, profil sans repas/équipements). */
interface LegacyStateV1 {
  version: 1;
  profile: (Omit<Profile, 'meals' | 'equipment' | 'showNutrition'> & Partial<Pick<Profile, 'meals' | 'equipment' | 'showNutrition'>>) | null;
  plan?: string[];
  cooked?: Record<number, boolean>;
  [key: string]: unknown;
}

/** Migre un état sauvegardé en v1 vers la forme v2, en préservant les données de l'utilisateur. */
export function migrateV1toV2(legacy: LegacyStateV1): AppState {
  const base = initialState();
  const plans = emptyPlans();
  if (Array.isArray(legacy.plan)) plans.diner = legacy.plan;
  const cooked: Record<string, boolean> = {};
  for (const [day, done] of Object.entries(legacy.cooked ?? {})) if (done) cooked[cookedKey('diner', Number(day))] = true;
  const profile = legacy.profile
    ? { ...legacy.profile, meals: legacy.profile.meals ?? ['diner'], equipment: legacy.profile.equipment ?? ['plaque'], showNutrition: legacy.profile.showNutrition ?? false }
    : null;
  // On retire les champs de forme v1 avant de fusionner.
  const { plan: _plan, cooked: _cooked, profile: _profile, version: _version, ...rest } = legacy;
  void _plan; void _cooked; void _profile; void _version;
  return { ...base, ...rest, version: 2, profile, plans, cooked };
}

function load(): AppState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { version?: number };
    if (parsed.version === 2) return { ...initialState(), ...(parsed as AppState) };
    if (parsed.version === 1) return migrateV1toV2(parsed as LegacyStateV1);
    return null;
  } catch {
    return null;
  }
}

function save(state: AppState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Stockage indisponible (navigation privée, quota) : l'app reste utilisable pour la session.
  }
}

const noopSubscribe = () => () => {};

interface StoreValue {
  state: AppState;
  hydrated: boolean;
  dispatch: (action: Action) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

/** État de l'app, gardé sur l'appareil (aucun compte distant en P1). */
export function AppStateProvider({ children }: { children: React.ReactNode }) {
  // Côté serveur : état vide. Côté client : état sauvegardé, lu une seule fois.
  const [state, rawDispatch] = useReducer(reducer, undefined, () => (typeof window === 'undefined' ? initialState('') : (load() ?? initialState())));
  // Faux pendant le rendu serveur et l'hydratation, vrai ensuite : évite tout écart de rendu.
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);

  useEffect(() => {
    if (hydrated) save(state);
  }, [state, hydrated]);

  const dispatch = useCallback((action: Action) => rawDispatch(action), []);
  const value = useMemo(() => ({ state, hydrated, dispatch }), [state, hydrated, dispatch]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useAppState(): StoreValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error('useAppState doit être utilisé dans <AppStateProvider>');
  return value;
}

/** Repas réellement planifiés dans l'ordre canonique, d'après le profil. */
export function plannedMeals(profile: Pick<Profile, 'meals'>): MealType[] {
  return MEAL_TYPES.filter((id) => profile.meals.includes(id));
}
