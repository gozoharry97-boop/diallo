'use client';

import { useState } from 'react';

const STORAGE_PREFIX = 'diallo:dismissed:';

function readDismissed(key: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(STORAGE_PREFIX + key) === '1';
  } catch {
    return false;
  }
}

/**
 * Fermeture persistante d'un bandeau non bloquant (v3 : compte, invitations…).
 * Lu une seule fois à l'initialisation : ces composants ne sont montés qu'une fois
 * l'état de l'app hydraté côté client (AppShell), donc pas d'écart d'hydratation.
 */
export function useDismissable(key: string): [boolean, () => void] {
  const [dismissed, setDismissed] = useState(() => readDismissed(key));

  const dismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(STORAGE_PREFIX + key, '1');
    } catch {
      // Stockage indisponible : la fermeture ne persiste pas, sans bloquer l'usage.
    }
  };

  return [dismissed, dismiss];
}
