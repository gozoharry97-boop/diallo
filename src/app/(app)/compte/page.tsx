'use client';

import { useState } from 'react';
import { BackLink, Loading, Page, PageHeader, layout } from '@/components/layout/Page';
import { Mascot } from '@/components/Mascot';
import { DialloMail } from '@/components/account/DialloMail';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { useAuth } from '@/state/auth';
import account from '@/components/account/account.module.css';

/** E14 — Compte : connexion par lien envoyé par e-mail, sans mot de passe. */
export default function AccountPage() {
  const { configured, status, email, sendLink, signOut } = useAuth();
  const [value, setValue] = useState('');
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim() || sending) return;
    setSending(true);
    setError(null);
    const err = await sendLink(value.trim());
    setSending(false);
    if (err) setError(err);
    else setSentTo(value.trim());
  };

  return (
    <Page narrow>
      <BackLink href="/semaine">Ma semaine</BackLink>
      <PageHeader title="Compte" subtitle="Connexion sans mot de passe" />

      {status === 'loading' ? (
        <Loading />
      ) : status === 'signedIn' ? (
        <div className={account.connected}>
          <div className={layout.row}>
            <span className={account.chipAvatar}><Mascot mood="fier" size={30} /></span>
            <strong className="title-sm">Tu es connecté</strong>
          </div>
          <p className={account.connectedEmail}>
            <Icon name="check" size={18} strokeWidth={2.2} label="Connecté" />
            {email}
          </p>
          <p className={`${layout.muted} mt-2`}>
            Ouvre Diallo sur un autre appareil en demandant un nouveau lien à cette adresse.
          </p>
          <Button variant="outline" className="mt-4" onClick={signOut}>Se déconnecter</Button>
        </div>
      ) : !configured ? (
        <>
          <DialloMail />
          <p className={layout.muted}>
            La connexion par e-mail n’est pas encore activée ici. Pas d’inquiétude : Diallo fonctionne sans
            compte, et tout reste sur cet appareil.
          </p>
        </>
      ) : sentTo ? (
        <>
          <DialloMail />
          <div className={account.sent} role="status" aria-live="polite">
            <strong className="title-sm">Regarde tes e-mails</strong>
            <p className="mt-2">
              On a envoyé un lien de connexion à <span className={account.sentEmail}>{sentTo}</span>. Ouvre-le sur
              cet appareil pour te connecter.
            </p>
            <div className={`${layout.row} mt-3`}>
              <Button variant="soft" onClick={() => void sendLink(sentTo)}>Renvoyer le lien</Button>
              <Button variant="link" onClick={() => { setSentTo(null); setValue(''); }}>Utiliser une autre adresse</Button>
            </div>
          </div>
        </>
      ) : (
        <>
          <DialloMail />
          <p>Reçois un lien de connexion par e-mail : un clic et c’est ouvert, aucun mot de passe à retenir.</p>
          <form className={account.form} onSubmit={submit} noValidate>
            <label className={account.label} htmlFor="compte-email">Ton adresse e-mail</label>
            <input
              id="compte-email"
              className={account.input}
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              placeholder="awa@exemple.fr"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              aria-describedby={error ? 'compte-error' : undefined}
              aria-invalid={error ? true : undefined}
            />
            {error && <p id="compte-error" className={account.error}>{error}</p>}
            <Button type="submit" variant="primary" block className="mt-4" disabled={sending}>
              {sending ? 'Envoi…' : 'Recevoir un lien de connexion'}
            </Button>
          </form>
        </>
      )}
    </Page>
  );
}
