import type { Metadata, Viewport } from 'next';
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

const APP_URL = (
  process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
).replace(/\/$/, '');

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0d1019'
};

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: 'Racing of Legends',
    template: '%s | Racing of Legends'
  },
  description:
    'Crie campeonatos de League of Legends com seus amigos. Pontuação customizável baseada em kills, mortes, assistências e muito mais.',
  keywords: [
    'league of legends',
    'campeonato lol',
    'torneio lol',
    'racing of legends',
    'campeonato entre amigos',
    'pontuação personalizada',
    'ranking lol',
    'competição league of legends'
  ],
  authors: [{ name: 'Racing of Legends' }],
  creator: 'Racing of Legends',
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true }
  },
  alternates: {
    canonical: '/'
  },
  icons: {
    icon: [
      { url: '/favicon32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon192.png', sizes: '192x192', type: 'image/png' }
    ],
    apple: [{ url: '/favicon192.png', sizes: '192x192', type: 'image/png' }],
    shortcut: '/favicon32.png'
  },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: APP_URL,
    siteName: 'Racing of Legends',
    title: 'Racing of Legends — Campeonatos de LoL entre amigos',
    description:
      'Crie campeonatos de League of Legends com seus amigos. Pontuação customizável baseada em kills, mortes, assistências e muito mais.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Racing of Legends'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Racing of Legends — Campeonatos de LoL entre amigos',
    description: 'Crie campeonatos de League of Legends com seus amigos.',
    images: ['/og-image.png']
  }
};

// Escape HTML special chars in static JSON-LD to prevent any script injection
function buildJsonLd() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': APP_URL,
    name: 'Racing of Legends',
    applicationCategory: 'GameApplication',
    operatingSystem: 'Web',
    description:
      'Plataforma para criação de campeonatos de League of Legends entre amigos com pontuação customizável e dados reais da API da Riot Games.',
    url: APP_URL,
    image: `${APP_URL}/og-image.png`,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
    inLanguage: 'pt-BR'
  };
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} ${cinzel.variable} ${exo2.variable} dark`}
    >
      <body className="antialiased">
        {children}
        {}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: buildJsonLd() }}
        />
      </body>
    </html>
  );
}
