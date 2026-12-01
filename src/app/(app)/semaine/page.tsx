'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { CONTINENTS, CUISINES_BY_ID, DAYS } from '@/domain/data/catalog';
import { formatDayMonth, weekStartOf } from '@/domain/dates';
import { eur } from '@/domain/format';
import { budgetStreak, passportStamps, piggyBank, type Mood } from '@/domain/game';
import { swapOptions } from '@/domain/planner';
import type { ContinentId } from '@/domain/types';
import { Page, layout } from '@/components/layout/Page';
import { Mascot } from '@/components/Mascot';
import { Button, ButtonLink } from '@/components/ui/Button';
import { RadioChips } from '@/components/ui/ChoiceGroup';
import { Dialog } from '@/components/ui/Dialog';
import { Icon } from '@/components/ui/Icon';
import { useToast } from '@/components/ui/Toast';
import { useDismissable } from '@/components/ui/useDismissable';
import { CuisineBadge, DinnerCard } from '@/components/week/DinnerCard';
import { PhotoFrame } from '@/components/week/PhotoFrame';
import { ChallengeCard, ProgressTiles } from '@/components/week/Progress';
import { BudgetCard } from '@/components/week/BudgetCard';
import { DayStrip } from '@/components/week/DayStrip';
import week from '@/components/week/week.module.css';
import page from './semaine.module.css';
import { composeWeek, useWeek } from '@/state/useWeek';

const HEADLINES: Record<Mood, string> = {
  content: 'Ta semaine tient le budget',
  fier: 'Tous tes dîners sont cuisinés !',
  inquiet: 'On ajuste ensemble ?',
  concentre: 'Ta semaine tient le budget',
};

export default function WeekPage() {
  const { state, dispatch, prices, livePrices, view } = useWeek();
  const toast = useToast();
  const [swapDay, setSwapDay] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [bannerClosed, closeBanner] = useDismissable('compte-banniere-semaine');
  const profile = state.profile!;

  const stamps = useMemo(() => passportStamps(state.history), [state.history]);
  if (!view) return null;

  const streak = budgetStreak(state.history);
  const toBuy = view.cost.lines.filter((l) => l.packs > 0).length;
  const allCooked = view.week.length > 0 && view.cookedCount === view.week.length;
  const mood: Mood = view.overBudget ? 'inquiet' : allCooked ? 'fier' : 'content';
  const staleWeek = state.weekStart !== weekStartOf();
  // Jour mis en avant : celui choisi, sinon le premier dîner pas encore cuisiné.
  const firstToCook = view.week.findIndex((_, day) => !state.cooked[day]);
  const selected = picked !== null && picked < view.week.length ? picked : Math.max(0, firstToCook);
  // Jour du calendrier dans la semaine en cours (v3, chantier 3) : null si la semaine n'est plus la semaine réelle.
  const todayIndex = staleWeek ? -1 : (new Date().getDay() + 6) % 7;
  const heroDay = todayIndex >= 0 && todayIndex < view.week.length ? todayIndex : null;
  const heroRecipe = heroDay !== null ? view.week[heroDay] : null;
  // Première visite (v3, chantier 5) : aucun historique de semaine et le bandeau n'a pas déjà été fermé.
  const firstVisit = state.history.length === 0;

  const recompose = () => {
    const snapshot = state;
    dispatch({ type: 'setPlan', plan: composeWeek(profile, state.pantry, prices) });
    toast({ message: 'Nouvelle semaine composée.', actionLabel: 'Annuler', onAction: () => dispatch({ type: 'restore', state: snapshot }) });
  };

  const bubble = view.overBudget
    ? `Même la semaine la moins chère dépasse de ${eur(-view.margin)}. Pas de panique : voici trois pistes.`
    : allCooked
      ? `Ta semaine est bouclée et tu gardes ${eur(view.margin)} pour ta cagnotte. On fait le bilan ?`
      : staleWeek
        ? 'Une nouvelle semaine commence. Fais le bilan de la précédente pour garder ta série.'
        : null;

  return (
    <Page>
      {firstVisit && !bannerClosed && (
        <aside className={week.accountBanner} aria-label="Créer un compte">
          <span className={week.accountBannerLink}>
            Garde ta semaine sur tous tes appareils · <b>Créer un compte en 10 s</b>
          </span>
          <button type="button" aria-label="Fermer ce message" className={week.accountBannerClose} onClick={closeBanner}>
            <Icon name="close" size={18} />
          </button>
        </aside>
      )}

      <header className={week.hello}>
        <Mascot mood={mood} size={56} />
        <div className={week.helloText}>
          <p className={week.eyebrow}>Semaine du {formatDayMonth(state.weekStart)}</p>
          <h1 className={week.headline}>{HEADLINES[mood]}</h1>
        </div>
        {streak > 0 && (
          <span className={week.streak}>
            <Icon name="flame" size={15} strokeWidth={2} />
            Série {streak}
          </span>
        )}
      </header>

      {bubble && (
        <section className={week.bubble} aria-label="Message de Diallo" aria-live="polite">
          <p>{bubble}</p>
          {(allCooked || staleWeek) && <ButtonLink href="/bilan" variant="dark" className="mt-2">Voir le bilan</ButtonLink>}
        </section>
      )}

      {heroRecipe && heroDay !== null && (
        <section className={week.hero} aria-labelledby="jour-titre">
          <div className={week.heroHead}>
            <h2 id="jour-titre" className={week.heroTitle}>Aujourd&apos;hui</h2>
            <span className={week.heroDate}>{DAYS[heroDay]}</span>
          </div>
          <div className={week.heroPhoto}>
            <PhotoFrame recipe={heroRecipe} aspect="16/9" />
          </div>
          <div className={week.heroBody}>
            <p className={week.heroMoment}>Dîner · {CUISINES_BY_ID[heroRecipe.cuisine].name}</p>
            <h3 className={week.heroName}>
              <Link href={`/recette?jour=${heroDay}`}>{heroRecipe.name}</Link>
            </h3>
            <p className={week.heroMeta}>
              <span className={week.heroMetaItem}><Icon name="clock" size={15} />{heroRecipe.minutes} min</span>
              <span>{eur(view.dinnerValues[heroDay] / profile.people)} la part</span>
            </p>
          </div>
          <div className={week.heroActions}>
            <Link href={`/recette?jour=${heroDay}`} className={week.heroCook}>Cuisiner maintenant</Link>
            <button type="button" className={week.heroSwap} aria-label={`Changer ce repas : ${heroRecipe.name}`} onClick={() => setSwapDay(heroDay)}>
              <Icon name="swap" size={20} />
            </button>
          </div>
        </section>
      )}

      <div className={week.weekLayout}>
        <div>
          <section aria-label={`Jours de la semaine du ${formatDayMonth(state.weekStart)}`}>
            <DayStrip weekStart={state.weekStart} dinners={view.week.length} cooked={state.cooked} selected={selected} onSelect={setPicked} />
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
          <section aria-labelledby="diners-titre">
            <div className={week.sectionHead}>
              <h2 id="diners-titre" className={week.sectionTitle}>La semaine</h2>
              <Button variant="outline" onClick={recompose}>
                <Icon name="refresh" size={16} />
                Recomposer
              </Button>
            </div>
            {view.week.length < profile.dinners && (
              <p className={`${layout.note} mb-3`}>
                Seulement {view.week.length} dîners correspondent à tes critères. Élargis-les dans Réglages pour en avoir {profile.dinners}.
              </p>
            )}
            <ol className={week.dinners}>
              {view.week.map((recipe, day) => (
                <DinnerCard
                  key={`${recipe.id}-${day}`}
                  recipe={recipe}
                  day={day}
                  perPerson={view.dinnerValues[day] / profile.people}
                  cooked={Boolean(state.cooked[day])}
                  newStamp={!stamps.has(recipe.cuisine)}
                  selected={day === selected}
                  past={todayIndex >= 0 && day < todayIndex}
                  isToday={day === todayIndex}
                  onToggleCooked={() => dispatch({ type: 'toggleCooked', day })}
                  onSwap={() => setSwapDay(day)}
                />
              ))}
            </ol>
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

      <SwapDialog day={swapDay} onClose={() => setSwapDay(null)} />
      <p className={`${layout.small} mt-8`}>
        <Link href="/mentions-legales">Mentions légales et confidentialité</Link>
      </p>
    </Page>
  );
}

const FILTERS: { value: ContinentId | 'all'; label: string }[] = [{ value: 'all', label: 'Tout' }, ...CONTINENTS.map((c) => ({ value: c.id, label: c.name }))];

/** E07 — Changer ce repas : suggestions avec le nouveau total de la semaine. */
function SwapDialog({ day, onClose }: { day: number | null; onClose: () => void }) {
  const { state, dispatch, prices, view } = useWeek();
  const toast = useToast();
  const [filter, setFilter] = useState<ContinentId | 'all'>('all');
  const [showAll, setShowAll] = useState(false);
  const profile = state.profile!;

  const options = useMemo(
    () => (day === null || !view ? [] : swapOptions(view.week, day, profile, state.pantry, prices)),
    [day, view, profile, state.pantry, prices],
  );
  if (day === null || !view) return <Dialog open={false} onClose={onClose} title="">{null}</Dialog>;

  const filtered = options.filter((o) => filter === 'all' || CUISINES_BY_ID[o.recipe.cuisine].continent === filter);
  const shown = showAll || filter !== 'all' ? filtered : filtered.slice(0, 5);
  const current = view.week[day];

  const close = () => {
    setShowAll(false);
    setFilter('all');
    onClose();
  };

  return (
    <Dialog open onClose={close} title="Changer ce repas" subtitle={`${DAYS[day]}, à la place de ${current?.name ?? ''}`}>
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
                dispatch({ type: 'swap', day, recipeId: o.recipe.id });
                toast({ message: `${DAYS[day]} : ${o.recipe.name}` });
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
