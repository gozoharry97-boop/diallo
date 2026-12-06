'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  ADMIN_COOKIE,
  checkAdminPassword,
  createAdminToken,
  isAdminConfigured,
} from '@/server/admin';

export interface LoginState {
  error: string | null;
}

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/back-office',
  maxAge: 60 * 60 * 12,
};

/** Connexion admin : vérifie le mot de passe côté serveur, pose le cookie signé. */
export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!isAdminConfigured()) {
    return { error: "Le back-office n'est pas configuré sur ce déploiement (ADMIN_PASSWORD et ADMIN_SESSION_SECRET manquants)." };
  }
  const password = String(formData.get('password') ?? '');
  if (!checkAdminPassword(password)) {
    return { error: 'Mot de passe incorrect.' };
  }
  (await cookies()).set(ADMIN_COOKIE, createAdminToken(), COOKIE_OPTIONS);
  redirect('/back-office');
}

/** Déconnexion : efface le cookie de session. */
export async function logout(): Promise<void> {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: '/back-office' });
  redirect('/back-office/connexion');
}
