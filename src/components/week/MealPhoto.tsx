import { MEALS_BY_ID } from '@/domain/data/catalog';
import type { MealType } from '@/domain/types';
import { Icon } from '../ui/Icon';
import styles from './week.module.css';

/**
 * Emplacement photo d'un repas. Les photos réelles (banques libres, créateurs crédités)
 * seront branchées plus tard — aucune image générée par IA. En l'absence de photo, on affiche
 * un pictogramme vectoriel du moment de repas sur sa teinte (repli neutre du brief).
 */
export function MealPhoto({ meal, ratio = '4/3', iconSize = 34 }: { meal: MealType; ratio?: '16/9' | '4/3'; iconSize?: number }) {
  const m = MEALS_BY_ID[meal];
  return (
    <span
      className={styles.photo}
      style={{ aspectRatio: ratio === '16/9' ? '16 / 9' : '4 / 3', background: m.tint }}
      aria-hidden="true"
    >
      <Icon name={m.icon} size={iconSize} strokeWidth={1.6} />
    </span>
  );
}
