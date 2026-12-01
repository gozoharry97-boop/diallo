'use client';

import { Section, layout } from '@/components/layout/Page';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { useAuth } from '@/state/auth';
import styles from './account.module.css';

/** Bloc « Compte » des Réglages (E11) : état connecté, déconnexion, ou invitation à se connecter. */
export function AccountSettings() {
  const { configured, status, email, name, signOut } = useAuth();

  return (
    <Section title="Compte" id="compte">
      {status === 'loading' ? (
        <p className={layout.muted}>Chargement…</p>
      ) : status === 'signedIn' ? (
        <div className={`${layout.card} ${styles.reglagesAccount}`}>
          <span className="grow">
            <span className="strong">{name}</span>
            <br />
            <span className={`${layout.muted} ${layout.small}`}>
              <Icon name="check" size={15} strokeWidth={2.2} /> {email}
            </span>
          </span>
          <Button variant="outline" onClick={signOut}>Se déconnecter</Button>
        </div>
      ) : !configured ? (
        <p className={layout.muted}>
          La connexion par e-mail n’est pas activée ici. Tes données restent sur cet appareil.
        </p>
      ) : (
        <>
          <p className={layout.muted}>
            Crée un compte pour retrouver Diallo sur tes autres appareils. Un lien par e-mail, sans mot de passe.
          </p>
          <ButtonLink href="/compte" variant="light" block className="mt-3">
            Créer un compte ou se connecter
          </ButtonLink>
        </>
      )}
    </Section>
  );
}
