'use client';

import { useState } from 'react';
import { Mascot } from '@/components/Mascot';
import { Button } from '@/components/ui/Button';
import { layout } from '@/components/layout/Page';
import { useAppState } from '@/state/store';
import { useToast } from '@/components/ui/Toast';
import ui from '@/components/ui/ui.module.css';
import page from './reglages.module.css';

/**
 * Bloc Compte (E11). En P1, le compte reste local à l'appareil : il personnalise l'espace
 * (prénom + avatar). La connexion par lien e-mail sur tous les appareils (E14) arrive plus tard.
 */
export function AccountBlock() {
  const { state, dispatch } = useAppState();
  const toast = useToast();
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');

  if (state.account) {
    return (
      <div className={`${layout.card} ${page.account}`}>
        <Mascot size={44} />
        <div className="grow">
          <p className="strong">{state.account.firstName}</p>
          {state.account.email && <p className={`${layout.muted} ${layout.small}`}>{state.account.email}</p>}
        </div>
        <Button variant="outline" onClick={() => { dispatch({ type: 'setAccount', account: null }); toast({ message: 'Compte retiré de cet appareil.' }); }}>
          Se déconnecter
        </Button>
      </div>
    );
  }

  const create = () => {
    const name = firstName.trim();
    if (!name) return;
    dispatch({ type: 'setAccount', account: { firstName: name, email: email.trim() || undefined } });
    toast({ message: `Bienvenue, ${name} !` });
  };

  return (
    <div className={layout.stack}>
      <p className={layout.muted}>
        Personnalise ton espace avec ton prénom. La connexion sur tous tes appareils par lien e-mail arrive bientôt.
      </p>
      <label className={ui.label} htmlFor="prenom">Ton prénom</label>
      <input id="prenom" className={ui.field} value={firstName} onChange={(e) => setFirstName(e.target.value)} autoComplete="given-name" />
      <label className={ui.label} htmlFor="email">E-mail (facultatif)</label>
      <input id="email" type="email" className={ui.field} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      <Button variant="dark" block disabled={!firstName.trim()} onClick={create}>Créer mon compte</Button>
    </div>
  );
}
