import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { env } from './env';

/**
 * Contrôle d'accès du back-office (B01–B06), entièrement côté serveur.
 *
 * Il n'existe pas encore de table d'utilisateurs (le compte E14 est en P2) : on
 * se contente d'un mot de passe d'équipe unique. La connexion pose un cookie
 * signé en HMAC (httpOnly) ; chaque rendu de page et chaque action serveur le
 * revérifient. L'interface n'est jamais la seule barrière.
 */

export const ADMIN_COOKIE = 'diallo_admin';
const SESSION_MAX_AGE = 60 * 60 * 12; // 12 h
const TOKEN_VERSION = 'v1';

/** Le back-office n'est utilisable que si les deux secrets sont configurés. */
export function isAdminConfigured(): boolean {
  return Boolean(env.adminPassword && env.adminSessionSecret);
}

function base64url(input: Buffer): string {
  return input.toString('base64url');
}

function sign(payload: string, secret: string): string {
  return base64url(createHmac('sha256', secret).update(payload).digest());
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

/** Vérifie le mot de passe saisi contre `ADMIN_PASSWORD`, à temps constant. */
export function checkAdminPassword(input: string): boolean {
  if (!env.adminPassword) return false;
  return safeEqual(input, env.adminPassword);
}

/** Jeton de session : `v1.<expiration>.<signature>`. */
export function createAdminToken(now: number = Date.now()): string {
  const secret = env.adminSessionSecret;
  if (!secret) throw new Error('ADMIN_SESSION_SECRET manquant');
  const expires = now + SESSION_MAX_AGE * 1000;
  const payload = `${TOKEN_VERSION}.${expires}`;
  return `${payload}.${sign(payload, secret)}`;
}

/** Valide la signature et l'expiration du jeton. */
export function verifyAdminToken(token: string | undefined, now: number = Date.now()): boolean {
  const secret = env.adminSessionSecret;
  if (!secret || !token) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [version, expiresRaw, signature] = parts;
  if (version !== TOKEN_VERSION) return false;
  const payload = `${version}.${expiresRaw}`;
  if (!safeEqual(signature, sign(payload, secret))) return false;
  const expires = Number(expiresRaw);
  return Number.isFinite(expires) && expires > now;
}

/** Lit le cookie de session et dit si la requête courante est authentifiée. */
export async function isAdminRequest(): Promise<boolean> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  return verifyAdminToken(token);
}

/**
 * Garde à appeler au rendu d'une page protégée et au début de chaque action
 * serveur. Redirige vers la connexion si la session est absente ou invalide.
 * `redirect()` lève une exception : le code suivant ne s'exécute pas.
 */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdminRequest())) {
    redirect('/back-office/connexion');
  }
}
