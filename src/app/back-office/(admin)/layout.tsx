import { Suspense } from 'react';
import { requireAdmin } from '@/server/admin';
import { BackOfficeNav } from './BackOfficeNav';
import styles from '../backoffice.module.css';

/**
 * Cadre protégé du back-office. La vérification de session lit le cookie
 * (donnée de requête) : avec Cache Components, cette lecture doit vivre
 * derrière une frontière <Suspense>. On enferme donc tout le cadre — y
 * compris la navigation — dans la garde, pour que rien ne s'affiche avant
 * l'autorisation ; un visiteur non authentifié ne voit que le repli, puis
 * est redirigé côté serveur vers la connexion.
 */
export default function BackOfficeLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className={styles.loadingFull}>Chargement du back-office…</div>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

async function AdminShell({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className={styles.shell}>
      <BackOfficeNav />
      <main className={styles.main} id="contenu">
        {children}
      </main>
    </div>
  );
}
