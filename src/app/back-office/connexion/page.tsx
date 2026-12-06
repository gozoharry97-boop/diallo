import type { Metadata } from 'next';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = {
  title: 'Connexion · Back-office',
  robots: { index: false, follow: false },
};

export default function ConnexionPage() {
  return <LoginForm />;
}
