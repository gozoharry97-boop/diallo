import { Mascot } from '@/components/Mascot';
import styles from './account.module.css';

/**
 * Illustration de l'écran Compte : Diallo (la marmite) avec une enveloppe.
 * Décorative — le titre et le texte de la page portent le sens.
 */
export function DialloMail({ size = 120 }: { size?: number }) {
  return (
    <div className={styles.mailScene} aria-hidden="true">
      <Mascot mood="content" size={size} steaming />
      <svg className={styles.envelope} width={64} height={46} viewBox="0 0 64 46" fill="none">
        <rect x="1.5" y="1.5" width="61" height="43" rx="6" fill="var(--color-surface)" stroke="var(--color-ink)" strokeWidth="2.5" />
        <path d="M4 6 L32 26 L60 6" fill="none" stroke="var(--color-ink)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4 6 L32 26 L60 6 L60 2 L4 2 Z" fill="var(--color-brand)" opacity="0.14" />
      </svg>
    </div>
  );
}
