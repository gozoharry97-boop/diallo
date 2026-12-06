'use client';

import { useActionState } from 'react';
import { Button } from '@/components/ui/Button';
import styles from '../backoffice.module.css';
import { login, type LoginState } from './actions';

const initialState: LoginState = { error: null };

export function LoginForm() {
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <main className={styles.loginWrap} id="contenu">
      <form className={styles.loginCard} action={formAction}>
        <div className={styles.brand}>
          <span className={styles.brandDot}>D</span>
          <span>
            Diallo
            <span className={styles.brandTag} style={{ display: 'block' }}>
              Back-office
            </span>
          </span>
        </div>
        <p className={styles.pageSub}>
          Espace réservé à l&apos;équipe Diallo. Connecte-toi avec le mot de passe interne.
        </p>

        {state.error && (
          <p className={styles.loginError} role="alert">
            {state.error}
          </p>
        )}

        <div className={styles.formRow}>
          <label className={styles.formLabel} htmlFor="password">
            Mot de passe
          </label>
          <input
            id="password"
            name="password"
            type="password"
            className={styles.input}
            autoComplete="current-password"
            required
            autoFocus
          />
        </div>

        <Button type="submit" variant="dark" block disabled={pending}>
          {pending ? 'Connexion…' : 'Se connecter'}
        </Button>
      </form>
    </main>
  );
}
