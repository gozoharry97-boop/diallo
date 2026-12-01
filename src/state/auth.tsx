'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { displayNameFrom, type AccountMetadata } from './account-name';

/**
 * Compte Diallo — connexion par lien envoyé par e-mail (Supabase Auth, sans mot de passe).
 *
 * Tout se passe côté navigateur avec la clé publique (anon) : le client Supabase détecte le
 * lien au retour (`detectSessionInUrl`) et garde la session sur l'appareil. La clé de service
 * (`src/server/`) n'est jamais exposée ici. Sans les variables publiques, le compte est
 * simplement indisponible et le reste de l'app fonctionne comme avant (mode dégradé).
 */

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** Vrai si la connexion par e-mail peut fonctionner (clés publiques présentes). */
export const authConfigured = Boolean(url && anonKey);

let browserClient: SupabaseClient | null = null;
/** Client navigateur, créé une seule fois et seulement dans le navigateur. */
function getBrowserSupabase(): SupabaseClient | null {
  if (typeof window === 'undefined' || !url || !anonKey) return null;
  browserClient ??= createClient(url, anonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' },
  });
  return browserClient;
}

export type AuthStatus = 'loading' | 'signedOut' | 'signedIn';

interface AuthValue {
  configured: boolean;
  status: AuthStatus;
  email: string | null;
  /** Prénom affiché (déduit du compte ou de l'e-mail). */
  name: string | null;
  /** Envoie le lien de connexion. Renvoie un message d'erreur, ou `null` si c'est parti. */
  sendLink: (email: string) => Promise<string | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>(authConfigured ? 'loading' : 'signedOut');
  const [email, setEmail] = useState<string | null>(null);
  const [name, setName] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getBrowserSupabase();
    if (!supabase) return;

    const apply = (user: { email?: string; user_metadata?: AccountMetadata } | null) => {
      if (user?.email) {
        setEmail(user.email);
        setName(displayNameFrom(user.email, user.user_metadata));
        setStatus('signedIn');
      } else {
        setEmail(null);
        setName(null);
        setStatus('signedOut');
      }
    };

    supabase.auth.getSession().then(({ data }) => apply(data.session?.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => apply(session?.user ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  const sendLink = useCallback(async (value: string): Promise<string | null> => {
    const supabase = getBrowserSupabase();
    if (!supabase) return 'La connexion par e-mail n’est pas disponible pour le moment.';
    const { error } = await supabase.auth.signInWithOtp({
      email: value,
      options: { emailRedirectTo: `${window.location.origin}/compte` },
    });
    if (!error) return null;
    return error.status === 429
      ? 'Trop d’essais. Patiente une minute avant de redemander un lien.'
      : 'L’envoi a échoué. Vérifie ton adresse et réessaie.';
  }, []);

  const signOut = useCallback(async () => {
    await getBrowserSupabase()?.auth.signOut();
  }, []);

  const value = useMemo<AuthValue>(
    () => ({ configured: authConfigured, status, email, name, sendLink, signOut }),
    [status, email, name, sendLink, signOut],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth doit être utilisé dans <AuthProvider>');
  return value;
}
