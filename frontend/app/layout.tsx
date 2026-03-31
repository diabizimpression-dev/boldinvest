import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'Boldinvest — Le Spotify des investissements',
  description: 'Scoring quantitatif hedge fund pour le retail. Scores 0-100 en temps réel.'
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
