'use client';

import Link from 'next/link';
import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { CONTINENTS, CUISINES_BY_ID, DAYS, MEALS_BY_ID } from '@/domain/data/catalog';
import { dayIndexInWeek, formatDayMonth, msUntilMidnight, weekStartOf } from '@/domain/dates';
import { eur } from '@/domain/format';
import { budgetStreak, passportStamps, piggyBank, type Mood } from '@/domain/game';
import { swapOptions } from '@/domain/planner';
import type { ContinentId, MealType } from '@/domain/types';
import { Page, layout } from '@/components/layout/Page';
import { Mascot } from '@/components/Mascot';
import { Button, ButtonLink } from '@/components/ui/Button';
import { RadioChips } from '@/components/ui/ChoiceGroup';
import { Dialog } from '@/components/ui/Dialog';
import { Icon } from '@/components/ui/Icon';
import { useToast } from '@/components/ui/Toast';
import { CuisineBadge, MealCard } from '@/components/week/DinnerCard';
import { ChallengeCard, ProgressTiles } from '@/components/week/Progress';
import { BudgetCard } from '@/components/week/BudgetCard';
import { DayStrip } from '@/components/week/DayStrip';
import week from '@/components/week/week.module.css';
import page from './semaine.module.css';
import { composeWeek, useWeek } from '@/state/useWeek';

const HEADLINES: Record<Mood, string> = {
  content: 'Ta semaine tient le budget',
  fier: 'Tous tes repas sont cuisinés !',
  inquiet: 'On ajuste ensemble ?',
  concentre: 'Ta semaine tient le budget',
};

type SwapTarget = { meal: MealType; day: number };

export default function WeekPage() {
  const { state, dispatch, prices, livePrices, view } = useWeek();
  const toast = useToast();
  const [swap, setSwap] = useState<SwapTarget | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const dayRefs = useRef<(HTMLElement | null)[]>([]);
  const profile = state.profile!;

  // Jour J : recalculé à chaque rendu, et on force un rendu au prochain minuit pour le faire basculer.
  const [, tick] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    const timer = setTimeout(tick, msUntilMidnight() + 1000);
    return () => clearTimeout(timer);
  });

  const stamps = useMemo(() => passportStamps(state.history), [state.history]);
  const today = dayIndexInWeek(state.weekStart);

  // Au chargement, on place le scroll sur le jour courant plutôt que sur le lundi.
  useEffect(() => {
    if (today >= 0 && today < profile.dinners) dayRefs.current[today]?.scrollIntoView({ block: 'nearest' });
    // Une seule fois, au montage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!view) return null;

  const streak = budgetStreak(state.history);
  const toBuy = view.cost.lines.filter((l) => l.packs > 0).length;
  const allCooked = view.plannedCount > 0 && view.totalCooked === view.plannedCount;
  const mood: Mood = view.overBudget ? 'inquiet' : allCooked ? 'fier' : 'content';
  const staleWeek = state.weekStart !== weekStartOf();

  const meals = view.meals;
  const isCooked = (meal: MealType, day: number) => Boolean(state.cooked[`${meal}:${day}`]);
  const mealsOfDay = (day: number) => meals.filter((m) => view.mealPlans[m][day]);
  const doneByDay = Array.from({ length: profile.dinners }, (_, day) => {
    const dm = mealsOfDay(day);
    return dm.length > 0 && dm.every((m) => isCooked(m, day));
  });

  const heroDay = today >= 0 && today < profile.dinners && mealsOfDay(today).length > 0 ? today : null;
  const heroTitle = meals.length === 1 ? MEALS_BY_ID[meals[0]].hero : 'Aujourd’hui';
  const selected = picked !== null && picked >= 0 && picked < profile.dinners ? picked : Math.max(0, Math.min(today, profile.dinners - 1));

  const recompose = () => {
    const snapshot = state;
    dispatch({ type: 'setPlan', plans: composeWeek(profile, state.pantry, prices) });
    toast({ message: 'Nouvelle semaine composée.', actionLabel: 'Annuler', onAction: () => dispatch({ type: 'restore', state: snapshot }) });
  };

  const selectDay = (day: number) => {
    setPicked(day);
    dayRefs.current[day]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  const bubble = view.overBudget
    ? `Même la semaine la moins chère dépasse de ${eur(-view.margin)}. Pas de panique : voici trois pistes.`
    : allCooked
      ? `Ta semaine est bouclée et tu gardes ${eur(view.margin)} pour ta cagnotte. On fait le bilan ?`
      : staleWeek
        ? 'Une nouvelle semaine commence. Fais le bilan de la précédente pour garder ta série.'
        : null;

  const renderMeal = (meal: MealType, day: number, hero: boolean) => {
    const recipe = view.mealPlans[meal][day];
    if (!recipe) return null;
    return (
      <MealCard
        key={`${meal}-${day}`}
        recipe={recipe}
        meal={meal}
        day={day}
        hero={hero}
        perPerson={view.mealValues[meal][day] / profile.people}
        cooked={isCooked(meal, day)}
        newStamp={meal === 'diner' && !stamps.has(recipe.cuisine)}
        onToggleCooked={() => dispatch({ type: 'toggleCooked', meal, day })}
        onSwap={() => setSwap({ meal, day })}
      />
    );
  };

  return (
    <Page>
      <header className={week.hello}>
        <Mascot mood={mood} size={56} />
        <div className={week.helloText}>
          <p className={week.eyebrow}>Semaine du {formatDayMonth(state.weekStart)}</p>
          <h1 className={week.headline}>{HEADLINES[mood]}</h1>
        </div>
        {state.account ? (
          <span className={week.account}>
            <Mascot size={34} />
            <span className={week.accountName}>{state.account.firstName}</span>
          </span>
        ) : (
          streak > 0 && (
            <span className={week.streak}>
              <Icon name="flame" size={15} strokeWidth={2} />
              Série {streak}
            </span>
          )
        )}
      </header>

      {!state.account && !state.accountBannerDismissed && (
        <section className={week.accountBanner} aria-label="Créer un compte">
          <div className="grow">
            <p className={week.accountBannerTitle}>Garde ta semaine sur tous tes appareils</p>
            <Link href="/reglages#compte" className={week.accountBannerLink}>Créer un compte en 10 s</Link>
          </div>
          <button type="button" className={week.accountClose} aria-label="Fermer" onClick={() => dispatch({ type: 'dismissAccountBanner' })}>
            <Icon name="close" size={18} strokeWidth={2.2} />
          </button>
        </section>
      )}

      {bubble && (
        <section className={week.bubble} aria-label="Message de Diallo" aria-live="polite">
          <p>{bubble}</p>
          {(allCooked || staleWeek) && <ButtonLink href="/bilan" variant="dark" className="mt-2">Voir le bilan</ButtonLink>}
        </section>
      )}

      <div className={week.weekLayout}>
        <div>
          <section aria-label={`Jours de la semaine du ${formatDayMonth(state.weekStart)}`}>
            <DayStrip weekStart={state.weekStart} days={profile.dinners} doneByDay={doneByDay} today={today} selected={selected} onSelect={selectDay} />
          </section>

          <BudgetCard profile={profile} view={view} livePrices={livePrices} toBuy={toBuy} />

          {view.overBudget && (
            <section className={`${layout.note} mt-6`} aria-labelledby="pistes">
              <h2 className="title-sm" id="pistes">Trois pistes pour rentrer dans ton budget</h2>
              <div className={`${layout.stack} mt-3`}>
                <Button variant="dark" block onClick={() => dispatch({ type: 'saveProfile', profile: { ...profile, budget: Math.ceil(view.cost.total) }, applyNow: true })}>
                  Passer le budget à {Math.ceil(view.cost.total)} €
                </Button>
                <ButtonLink href="/reglages" variant="outline" block>Ajouter une épicerie spécialisée</ButtonLink>
                <ButtonLink href="/reglages" variant="outline" block>Élargir mes cuisines ou mon temps</ButtonLink>
              </div>
            </section>
          )}

          <div className="mt-8">
            <ProgressTiles savings={piggyBank(state.history)} stamps={stamps.size} cooked={view.cookedCount} dinners={view.week.length} />
            {view.challenge && <ChallengeCard challenge={view.challenge} done={view.challengeDone} />}
          </div>
        </div>

        <div>
          {heroDay !== null && (
            <section className={week.heroSection} aria-labelledby="hero-titre">
              <div className={week.sectionHead}>
                <h2 id="hero-titre" className={week.sectionTitle}>{heroTitle}</h2>
                <span className={week.heroDate}>{DAYS[heroDay]}</span>
              </div>
              <ol className={week.meals}>
                {mealsOfDay(heroDay).map((meal, i) => renderMeal(meal, heroDay, i === 0))}
              </ol>
            </section>
          )}

          <section className="mt-6" aria-labelledby="semaine-titre">
            <div className={week.sectionHead}>
              <h2 id="semaine-titre" className={week.sectionTitle}>La semaine</h2>
              <Button variant="outline" onClick={recompose}>
                <Icon name="refresh" size={16} />
                Recomposer
              </Button>
            </div>
            {view.week.length < profile.dinners && (
              <p className={`${layout.note} mb-3`}>
                Seulement {view.week.length} jours correspondent à tes critères. Élargis-les dans Réglages pour en avoir {profile.dinners}.
              </p>
            )}
            <div className={week.days7}>
              {Array.from({ length: profile.dinners }, (_, day) => {
                const dayMeals = mealsOfDay(day);
                if (!dayMeals.length) return null;
                const past = today >= 0 && day < today;
                const isToday = day === today;
                const label = (
                  <span className={week.dayGroupLabel}>
                    <span className={week.dayGroupName}>{DAYS[day]}</span>
                    {past && <span className={week.dayGroupMeta}>{dayMeals.filter((m) => isCooked(m, day)).length}/{dayMeals.length} cuisiné{dayMeals.length > 1 ? 's' : ''}</span>}
                  </span>
                );
                const cards = <ol className={week.meals}>{dayMeals.map((meal) => renderMeal(meal, day, false))}</ol>;
                return (
                  <section
                    key={day}
                    ref={(el) => { dayRefs.current[day] = el; }}
                    className={`${week.dayGroup} ${isToday ? week.dayGroupToday : ''} ${past ? week.dayGroupPast : ''}`}
                    aria-label={DAYS[day]}
                  >
                    {past ? (
                      <details>
                        <summary className={week.daySummary}>{label}<Icon name="chevronDown" size={18} /></summary>
                        <div className="mt-3">{cards}</div>
                      </details>
                    ) : (
                      <>
                        <div className={week.dayGroupHead}>{label}{isToday && <span className={week.todayTag}>Aujourd’hui</span>}</div>
                        {cards}
                      </>
                    )}
                  </section>
                );
              })}
            </div>
          </section>

          <section className={`${week.importCard} mt-6`} aria-labelledby="import-titre">
            <div className="grow">
              <h2 className={week.importTitle} id="import-titre">Vu une recette sur les réseaux ?</h2>
              <p className={`${layout.muted} mt-1`}>
                Colle le lien TikTok, Instagram ou YouTube : j’en fais une recette cocotte-minute avec ta liste de courses.
              </p>
              <ButtonLink href="/importer" variant="outline" className="mt-3">Importer une vidéo</ButtonLink>
            </div>
            <span aria-hidden="true" className={week.importIcon}>
              <Icon name="play" size={26} />
            </span>
          </section>
        </div>
      </div>

      <SwapDialog target={swap} onClose={() => setSwap(null)} />
      <p className={`${layout.small} mt-8`}>
        <Link href="/mentions-legales">Mentions légales et confidentialité</Link>
      </p>
    </Page>
  );
}

const FILTERS: { value: ContinentId | 'all'; label: string }[] = [{ value: 'all', label: 'Tout' }, ...CONTINENTS.map((c) => ({ value: c.id, label: c.name }))];

/** E07 — Changer ce repas : suggestions avec le nouveau total de la semaine. */
function SwapDialog({ target, onClose }: { target: SwapTarget | null; onClose: () => void }) {
  const { state, dispatch, prices, view } = useWeek();
  const toast = useToast();
  const [filter, setFilter] = useState<ContinentId | 'all'>('all');
  const [showAll, setShowAll] = useState(false);
  const profile = state.profile!;

  const options = useMemo(() => {
    if (target === null || !view) return [];
    const mealWeek = view.mealPlans[target.meal];
    const others = view.meals.filter((m) => m !== target.meal).flatMap((m) => view.mealPlans[m]);
    return swapOptions(mealWeek, target.day, profile, state.pantry, prices, undefined, others);
  }, [target, view, profile, state.pantry, prices]);

  if (target === null || !view) return <Dialog open={false} onClose={onClose} title="">{null}</Dialog>;

  const filtered = options.filter((o) => filter === 'all' || CUISINES_BY_ID[o.recipe.cuisine].continent === filter);
  const shown = showAll || filter !== 'all' ? filtered : filtered.slice(0, 5);
  const current = view.mealPlans[target.meal][target.day];
  const mealLabel = MEALS_BY_ID[target.meal].name.toLowerCase();

  const close = () => {
    setShowAll(false);
    setFilter('all');
    onClose();
  };

  return (
    <Dialog open onClose={close} title="Changer ce repas" subtitle={`${DAYS[target.day]} ${mealLabel}, à la place de ${current?.name ?? ''}`}>
      <RadioChips legend="Filtrer par continent" hideLegend options={FILTERS} value={filter} onChange={setFilter} />
      <h3 className={page.groupTitle}>
        {filter === 'all' && !showAll ? 'Mes 5 suggestions' : `${filtered.length} recettes`}
      </h3>
      <p className={`${layout.muted} ${layout.small} mb-3`}>Nouveau total de la semaine à droite.</p>
      {shown.length === 0 && <p className={layout.muted}>Aucune autre recette ne correspond à tes critères ici.</p>}
      <ul role="list" className={`${layout.stack} list-reset`}>
        {shown.map((o) => (
          <li key={o.recipe.id}>
            <button
              type="button"
              disabled={o.blocked !== null}
              onClick={() => {
                dispatch({ type: 'swap', meal: target.meal, day: target.day, recipeId: o.recipe.id });
                toast({ message: `${DAYS[target.day]} ${mealLabel} : ${o.recipe.name}` });
                close();
              }}
              className={`${layout.card} ${page.option} ${o.blocked ? page.optionBlocked : ''}`}
            >
              <CuisineBadge cuisine={o.recipe.cuisine} size={44} />
              <span className="grow">
                <span className={page.optionName}>{o.recipe.name}</span>
                <span className={`${layout.small} ${page.optionMeta}`}>
                  {CUISINES_BY_ID[o.recipe.cuisine].name}, {o.recipe.minutes} min
                  {o.blocked === 'hors budget' ? ', hors budget' : o.blocked === 'flexitarien' ? ', déjà 2 soirs viande' : ''}
                </span>
              </span>
              <span className={`mono ${page.optionPrice}`}>
                <span className={page.optionName}>{eur(o.total)}</span>
                <span className={o.delta <= 0 ? `${page.delta} ${page.deltaGood}` : page.delta}>
                  {o.delta > 0 ? '+' : o.delta < 0 ? '−' : ''}{eur(Math.abs(o.delta))}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {filter === 'all' && !showAll && filtered.length > 5 && (
        <Button className="mt-4" variant="outline" block onClick={() => setShowAll(true)}>
          Voir les {filtered.length} recettes compatibles
        </Button>
      )}
      <ButtonLink href="/importer" variant="link">Ou coller un lien de vidéo</ButtonLink>
    </Dialog>
  );
}
