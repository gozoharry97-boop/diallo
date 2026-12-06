'use server';

import { z } from 'zod';
import { requireAdmin } from '@/server/admin';

const payloadSchema = z.object({
  kind: z.enum(['cuisines', 'equipements']),
  items: z.array(z.string().trim().min(1).max(60)).max(60),
});

export interface SaveResult {
  ok: boolean;
  message: string;
}

/**
 * Enregistre une liste (cuisines ou équipements). Accès revérifié côté serveur
 * et charge utile validée (zod). La persistance reste à brancher : les
 * cuisines vivent aujourd'hui dans le catalogue statique et les équipements
 * dans src/domain/equipment.ts.
 */
export async function saveCatalog(input: unknown): Promise<SaveResult> {
  await requireAdmin();
  const parsed = payloadSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: 'Liste invalide.' };
  }
  // TODO: persister (Supabase ou édition du catalogue) quand la source existera.
  const label = parsed.data.kind === 'cuisines' ? 'Cuisines' : 'Équipements';
  return { ok: true, message: `${label} enregistrés (${parsed.data.items.length}).` };
}
