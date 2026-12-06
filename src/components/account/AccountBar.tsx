'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Mascot } from '@/components/Mascot';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { useAuth } from '@/state/auth';
import styles from './account.module.css';

const DISMISS_KEY = 'diallo:compte-banner';

/**
 * En tête de Ma semaine : pastille « connecté » (avatar Diallo + prénom) quand on l'est,
 * sinon un bandeau discret et fermable qui propose de créer un compte.
 */
export function AccountBar() {
  const { configured, status, name } = useAuth();
  // Lu une seule fois à l'initialisation. Le bandeau n'est de toute façon rendu qu'une fois la
  // session résolue (status « signedOut »), donc après l'hydratation : pas d'écart serveur/client.
  const [dismissed, setDismissed] = useState(() => {
    try {
      return typeof window !== 'undefined' && window.localStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  const close = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Stockage indisponible : le bandeau réapparaîtra, sans gravité.
    }
  };

  if (status === 'signedIn') {
    return (
      <div className={`${styles.bar} ${styles.barEnd}`}>
        <Link href="/compte" className={styles.chip}>
          <span className={styles.chipAvatar}>
            <Mascot mood="content" size={28} />
          </span>
          <span>{name}</span>
        </Link>
      </div>
    );
  }

  if (!configured || status !== 'signedOut' || dismissed) return null;

  return (
    <div className={styles.bar}>
      <div className={styles.banner}>
        <span className={styles.bannerText}>
          <span className={styles.bannerTitle}>Garde ta semaine sur tous tes appareils</span>
          <br />
          <span className={styles.bannerSub}>Un compte, c’est 10 secondes et pas de mot de passe.</span>
        </span>
        <ButtonLink href="/compte" variant="dark">Créer un compte</ButtonLink>
        <button type="button" className={styles.bannerClose} aria-label="Fermer ce message" onClick={close}>
          <Icon name="close" size={20} />
        </button>
      </div>
    </div>
  );
}
