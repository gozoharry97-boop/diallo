'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon, type IconName } from '@/components/ui/Icon';
import { logout } from '../connexion/actions';
import styles from '../backoffice.module.css';

const LINKS: { href: string; code: string; label: string; icon: IconName }[] = [
  { href: '/back-office', code: 'B01', label: 'Accueil', icon: 'level' },
  { href: '/back-office/recettes', code: 'B02', label: 'Recettes', icon: 'pot' },
  { href: '/back-office/cuisines', code: 'B03', label: 'Cuisines & équipements', icon: 'globe' },
  { href: '/back-office/prix', code: 'B04', label: 'Catalogue prix', icon: 'wallet' },
  { href: '/back-office/videos', code: 'B05', label: 'Vidéos à modérer', icon: 'play' },
  { href: '/back-office/metriques', code: 'B06', label: 'Métriques', icon: 'level' },
];

export function BackOfficeNav() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === '/back-office' ? pathname === '/back-office' : pathname.startsWith(href);

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.brandDot}>D</span>
        <span>
          Diallo
          <span className={styles.brandTag} style={{ display: 'block' }}>
            Back-office
          </span>
        </span>
      </div>

      <nav aria-label="Back-office">
        <ul className={styles.navList}>
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={styles.navLink}
                aria-current={isActive(link.href) ? 'page' : undefined}
              >
                <Icon name={link.icon} size={18} />
                <span className={styles.navCode}>{link.code}</span>
                <span>{link.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className={styles.sidebarFooter}>
        <form action={logout}>
          <button type="submit" className={styles.logoutButton}>
            <Icon name="back" size={16} />
            Se déconnecter
          </button>
        </form>
        <span>Interface interne — données de démonstration.</span>
      </div>
    </aside>
  );
}
