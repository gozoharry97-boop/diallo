'use server';

import { requireAdmin } from '@/server/admin';

export interface ModerationResult {
  ok: boolean;
  message: string;
}

/**
 * Modération d'une recette importée. La vérification admin est refaite ici,
 * côté serveur : masquer les boutons ne suffirait pas. La persistance (table
 * de file d'attente) reste à brancher ; l'action valide l'accès et accuse
 * réception de la décision.
 */
async function moderate(id: string, decision: 'approve' | 'reject'): Promise<ModerationResult> {
  await requireAdmin();
  if (!id) return { ok: false, message: 'Identifiant manquant.' };
  // TODO: écrire la décision dans la file (Supabase) quand la table existera.
  return {
    ok: true,
    message: decision === 'approve' ? 'Recette approuvée.' : 'Recette rejetée.',
  };
}

export async function approveVideo(id: string): Promise<ModerationResult> {
  return moderate(id, 'approve');
}

export async function rejectVideo(id: string): Promise<ModerationResult> {
  return moderate(id, 'reject');
}
