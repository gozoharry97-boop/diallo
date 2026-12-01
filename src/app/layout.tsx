import type { Metadata, Viewport } from 'next';
import '@fontsource/dm-sans/400.css';
import '@fontsource/dm-sans/500.css';
import '@fontsource/dm-sans/600.css';
import '@fontsource/dm-sans/700.css';
import '@fontsource/bricolage-grotesque/700.css';
import '@fontsource/bricolage-grotesque/800.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/600.css';
import './globals.css';
import { AppStateProvider } from '@/state/store';
import { AuthProvider } from '@/state/auth';
import { ToastProvider } from '@/components/ui/Toast';

export const metadata: Metadata = {
  title: { default: 'Diallo — tes dîners dans ton budget', template: '%s · Diallo' },
  description: 'Diallo compose tes dîners de la semaine avec les prix de tes magasins, épiceries du monde comprises, et te prépare la liste de courses.',
  applicationName: 'Diallo',
};

export const viewport: Viewport = {
  themeColor: '#c2451e',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <a className="skip-link" href="#contenu">
          Aller au contenu
        </a>
        <AppStateProvider>
          <AuthProvider>
            <ToastProvider>{children}</ToastProvider>
          </AuthProvider>
        </AppStateProvider>
      </body>
    </html>
  );
}
