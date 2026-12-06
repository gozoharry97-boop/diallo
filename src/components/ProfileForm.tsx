'use client';

import { useMemo, useState } from 'react';
import { CONTINENTS, CUISINES, DIETS, EQUIPMENT, EXCLUSIONS, MAX_MINUTES_OPTIONS, MEALS, SPECIALTY_STORES, SUPERMARKETS, orderMeals } from '@/domain/data/catalog';
import { candidates, cheapestWeekTotal } from '@/domain/planner';
import type { CuisineId, EquipmentId, MealType, Profile } from '@/domain/types';
import { usePrices } from '@/state/usePrices';
import { eur } from '@/domain/format';
import { Button } from './ui/Button';
import { CheckChips, RadioChips } from './ui/ChoiceGroup';
import { Icon } from './ui/Icon';
import { Stepper } from './ui/Stepper';
import { layout } from './layout/Page';
import styles from './ProfileForm.module.css';

const toggle = <T,>(list: readonly T[], value: T): T[] => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

type Setter = (profile: Profile) => void;

export function StoresFields({ profile, onChange }: { profile: Profile; onChange: Setter }) {
  return (
    <div className={styles.fields}>
      <RadioChips
        legend="Ton supermarché principal"
        options={SUPERMARKETS.map((s) => ({ value: s.id, label: s.name }))}
        value={profile.store}
        onChange={(store) => onChange({ ...profile, store })}
      />
      <CheckChips
        legend="Tu passes aussi par… (facultatif)"
        hint="Chaque produit ira dans la liste du magasin où il coûte le moins cher."
        layout="cards"
        options={SPECIALTY_STORES.map((s) => ({ value: s.id, label: s.name, detail: s.description }))}
        values={profile.extras}
        onToggle={(id) => onChange({ ...profile, extras: toggle(profile.extras, id) })}
      />
    </div>
  );
}

export function CuisinesFields({ profile, onChange }: { profile: Profile; onChange: Setter }) {
  const [open, setOpen] = useState<string | null>(null);
  const openToAll = profile.cuisines.length === 0;
  return (
    <div className={styles.fields}>
      <label className={styles.openAll}>
        <input type="checkbox" checked={openToAll} onChange={() => onChange({ ...profile, cuisines: [] })} disabled={openToAll} />
        <Icon name="globe" size={24} />
        <span>
          <span className={styles.openAllTitle}>Ouvert à tout</span>
          <span className={styles.openAllDetail}>{CUISINES.length} cuisines, je varie chaque soir</span>
        </span>
      </label>
      <div>
        <p className={styles.subhead}>Ou choisis par continent</p>
        <ul role="list" className={`${layout.stack} list-reset`}>
          {CONTINENTS.map((continent) => {
            const items = CUISINES.filter((c) => c.continent === continent.id);
            const count = items.filter((c) => profile.cuisines.includes(c.id)).length;
            const expanded = open === continent.id;
            return (
              <li key={continent.id} className={styles.continent}>
                <div className={styles.continentHead}>
                  <span>
                    <span className={styles.continentName}>{continent.name}</span>
                    <span className={count ? styles.continentCount : styles.continentSummary}>
                      {count ? `${count} ${count > 1 ? 'cuisines choisies' : 'cuisine choisie'}` : continent.summary}
                    </span>
                  </span>
                  <Button variant="soft" aria-expanded={expanded} aria-controls={`cuisines-${continent.id}`} onClick={() => setOpen(expanded ? null : continent.id)}>
                    {expanded ? 'Masquer' : 'Choisir'}
                  </Button>
                </div>
                {expanded && (
                  <div id={`cuisines-${continent.id}`} className={styles.continentBody}>
                    <CheckChips<CuisineId>
                      legend={`Cuisines : ${continent.name}`}
                      hideLegend
                      options={items.map((c) => ({ value: c.id, label: c.name }))}
                      values={profile.cuisines}
                      onToggle={(id) => onChange({ ...profile, cuisines: toggle(profile.cuisines, id) })}
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export function DietFields({ profile, onChange }: { profile: Profile; onChange: Setter }) {
  const [showExclusions, setShowExclusions] = useState(profile.exclusions.length > 0);
  const count = candidates(profile).length;
  const diet = DIETS.find((d) => d.id === profile.diet);
  return (
    <div className={styles.fields}>
      <div>
        <RadioChips legend="Ton alimentation" options={DIETS.map((d) => ({ value: d.id, label: d.name }))} value={profile.diet} onChange={(d) => onChange({ ...profile, diet: d })} />
        {diet?.hint && <p className={styles.hint}>{diet.hint}</p>}
      </div>
      <div>
        <Button variant="light" block aria-expanded={showExclusions} aria-controls="exclusions" onClick={() => setShowExclusions((v) => !v)} className={styles.disclosure}>
          <span>J’ai des allergies ou des interdits{profile.exclusions.length ? ` (${profile.exclusions.length})` : ''}</span>
          <Icon name="chevronDown" />
        </Button>
        {showExclusions && (
          <div id="exclusions" className={styles.continentBody}>
            <CheckChips
              legend="À éviter"
              hideLegend
              options={EXCLUSIONS.map((e) => ({ value: e.id, label: e.name }))}
              values={profile.exclusions}
              onToggle={(id) => onChange({ ...profile, exclusions: toggle(profile.exclusions, id) })}
            />
          </div>
        )}
      </div>
      <RadioChips legend="Temps maximum en cuisine" options={MAX_MINUTES_OPTIONS} value={profile.maxMinutes} onChange={(m) => onChange({ ...profile, maxMinutes: m })} />
      <p className={count >= 3 ? styles.count : styles.countLow} role="status">
        <Icon name={count >= 3 ? 'check' : 'alert'} size={18} strokeWidth={2.2} />
        {count >= 3 ? `${count} recettes correspondent à tes choix` : `Seulement ${count} recette${count > 1 ? 's' : ''} : élargis un critère pour continuer.`}
      </p>
    </div>
  );
}

/** Étape 4 « Votre cuisine » : 6 équipements en pictogrammes, aucun obligatoire. */
export function KitchenFields({ profile, onChange }: { profile: Profile; onChange: Setter }) {
  const nothingSpecial = profile.equipment.length === 1 && profile.equipment[0] === 'plaque';
  const toggleEquip = (id: EquipmentId) => onChange({ ...profile, equipment: toggle(profile.equipment, id) });
  return (
    <div className={styles.fields}>
      <fieldset className={styles.group}>
        <legend className="visually-hidden">Équipements de ta cuisine</legend>
        <div className={styles.kitchenGrid}>
          {EQUIPMENT.map((e) => (
            <label key={e.id} className={styles.kitchenTile}>
              <input type="checkbox" checked={profile.equipment.includes(e.id)} onChange={() => toggleEquip(e.id)} />
              <Icon name={e.icon} size={30} />
              <span>{e.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <Button variant="light" block className={styles.kitchenNothing} aria-pressed={nothingSpecial} onClick={() => onChange({ ...profile, equipment: ['plaque'] })}>
          Je n’ai rien de spécial
        </Button>
        <p className={styles.hint}>Tu pourras modifier plus tard dans les Réglages.</p>
      </div>
    </div>
  );
}

/** Sélecteur de repas à planifier (au moins un reste coché). */
export function MealsFields({ profile, onChange }: { profile: Profile; onChange: Setter }) {
  const toggleMeal = (id: MealType) => {
    const next = orderMeals(toggle(profile.meals, id));
    if (next.length) onChange({ ...profile, meals: next });
  };
  return (
    <div className={styles.fields}>
      <CheckChips<MealType>
        legend="Quels repas veux-tu planifier ?"
        hint="Par défaut, seul le dîner. Tu peux ajouter le petit-déjeuner et le déjeuner."
        layout="cards"
        options={MEALS.map((m) => ({ value: m.id, label: m.name }))}
        values={profile.meals}
        onToggle={toggleMeal}
      />
    </div>
  );
}

export function HouseholdBudgetFields({ profile, onChange, withMeals = true }: { profile: Profile; onChange: Setter; withMeals?: boolean }) {
  const { prices } = usePrices(profile);
  const meals = orderMeals(profile.meals);
  const perMeal = useMemo(
    () => cheapestWeekTotal(profile, prices),
    // Le minimum par repas ne dépend ni du budget ni de la liste de repas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [prices, profile.people, profile.dinners, profile.diet, profile.exclusions, profile.cuisines, profile.maxMinutes],
  );
  const minimum = Number.isFinite(perMeal) ? perMeal * Math.max(1, meals.length) : NaN;
  const rounded = Number.isFinite(minimum) ? Math.ceil(minimum) : null;

  return (
    <div className={styles.fields}>
      {withMeals && <MealsFields profile={profile} onChange={onChange} />}
      <div className={layout.stack}>
        <Stepper label="Personnes à table" value={profile.people} min={1} max={8} unitLabel={['Une personne', '']} onChange={(people) => onChange({ ...profile, people })} />
        <Stepper label="Jours par semaine" value={profile.dinners} min={3} max={7} unitLabel={['Un jour', '']} onChange={(dinners) => onChange({ ...profile, dinners })} />
      </div>
      <div className={layout.card}>
        <label htmlFor="budget" className={styles.subhead}>
          Budget de la semaine{meals.length > 1 ? '' : ' pour les dîners'}
        </label>
        <p className={styles.budget} aria-hidden="true">{profile.budget} €</p>
        <input
          id="budget"
          type="range"
          min={10}
          max={250}
          step={1}
          value={profile.budget}
          aria-valuetext={`${profile.budget} euros`}
          onChange={(e) => onChange({ ...profile, budget: Number(e.target.value) })}
          className={styles.range}
        />
        {rounded !== null && (
          <p className={`${layout.muted} ${layout.small}`}>
            Minimum réaliste avec tes magasins{meals.length > 1 ? ` pour ${meals.length} repas` : ''} : environ {eur(rounded)}
          </p>
        )}
        {rounded !== null && profile.budget < rounded && (
          <p className={`${layout.note} mt-3`}>
            C’est sous le minimum : je te proposerai la semaine la moins chère possible et je t’indiquerai l’écart.
          </p>
        )}
      </div>
    </div>
  );
}
