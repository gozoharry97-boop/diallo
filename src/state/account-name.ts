/**
 * Prénom affiché pour un compte. La connexion par lien e-mail ne demande pas de nom :
 * on prend le prénom des métadonnées du compte s'il existe, sinon on le déduit de l'e-mail.
 * Fonction pure (sans dépendance au navigateur) pour rester testable.
 */

/** Métadonnées éventuelles d'un compte Supabase (remplies si un jour on collecte un nom). */
export interface AccountMetadata {
  first_name?: unknown;
  full_name?: unknown;
  name?: unknown;
}

const firstToken = (value: string): string => value.trim().split(/[\s._+-]+/).filter(Boolean)[0] ?? '';

const capitalize = (value: string): string => (value ? value[0].toLocaleUpperCase('fr') + value.slice(1) : value);

/** Prénom lisible, toujours non vide dès qu'un e-mail est fourni. */
export function displayNameFrom(email: string | null | undefined, metadata?: AccountMetadata | null): string {
  const fromMeta = [metadata?.first_name, metadata?.full_name, metadata?.name]
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    .map(firstToken)
    .find(Boolean);
  if (fromMeta) return capitalize(fromMeta);

  const local = (email ?? '').split('@')[0] ?? '';
  // On retire les chiffres de fin (« awa92 » → « awa ») et on garde le premier bloc.
  const guess = firstToken(local).replace(/\d+$/, '');
  return capitalize(guess) || 'Chef';
}
