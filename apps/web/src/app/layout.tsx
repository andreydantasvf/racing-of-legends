import type { Metadata } from 'next';
import { Geist, Geist_Mono, Cinzel, Exo_2 } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin']
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin']
});

const cinzel = Cinzel({
  variable: '--font-display',
  subsets: ['latin'],
  weight: ['700', '900']
});

const exo2 = Exo_2({
  variable: '--font-heading',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700']
});

export const metadata: Metadata = {
  title: 'Racing of Legends',
  description: 'Campeonatos de League of Legends entre amigos'
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} ${cinzel.variable} ${exo2.variable} dark`}
    >
      <body className="antialiased">{children}</body>
    </html>
  );
}
