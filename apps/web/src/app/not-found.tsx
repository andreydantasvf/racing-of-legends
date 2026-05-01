import { Suspense } from 'react';
import Link from 'next/link';
import { Swords, Trophy, Home } from 'lucide-react';
import LandingNav from './_components/landing-nav';
import { LoginModal } from '@/components/shared/login-modal';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <LandingNav />
      <Suspense>
        <LoginModal />
      </Suspense>

      {/* Background layer */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
        {/* Hex grid */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='100'%3E%3Cpath d='M28 2 L54 17 L54 47 L28 62 L2 47 L2 17 Z' fill='none' stroke='%23353d4a' stroke-width='0.6' opacity='0.5'/%3E%3Cpath d='M28 62 L54 77 L54 107 L28 122 L2 107 L2 77 Z' fill='none' stroke='%23353d4a' stroke-width='0.6' opacity='0.5'/%3E%3C/svg%3E")`,
            backgroundSize: '56px 100px'
          }}
        />
        {/* Blue ambient glow — top left */}
        <div
          className="absolute top-0 -left-32 w-3/4 h-3/4 rounded-full"
          style={{
            background:
              'radial-gradient(ellipse 60% 60% at 30% 20%, oklch(0.65 0.2 250 / 0.18) 0%, transparent 70%)'
          }}
        />
        {/* Gold ambient glow — bottom right */}
        <div
          className="absolute -bottom-16 -right-16 w-1/2 h-1/2"
          style={{
            background:
              'radial-gradient(ellipse 60% 50% at 70% 80%, oklch(0.78 0.16 85 / 0.12) 0%, transparent 70%)'
          }}
        />
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 pt-16 text-center">
        {/* Icon */}
        <div
          className="w-18 h-18 rounded-2xl flex items-center justify-center mb-8"
          style={{
            width: '4.5rem',
            height: '4.5rem',
            background: 'oklch(0.22 0.03 260)',
            color: 'var(--hextech-blue)',
            boxShadow: '0 0 32px oklch(0.65 0.2 250 / 0.2)'
          }}
        >
          <Swords size={32} strokeWidth={1.5} />
        </div>

        {/* 404 */}
        <span
          className="font-black leading-none select-none mb-4"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(8rem, 28vw, 14rem)',
            background:
              'linear-gradient(135deg, var(--hextech-blue-light) 0%, var(--hextech-blue) 45%, var(--hextech-gold) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            filter: 'drop-shadow(0 0 40px oklch(0.65 0.2 250 / 0.35))'
          }}
        >
          404
        </span>

        {/* Title */}
        <h1
          className="font-bold text-3xl sm:text-4xl text-foreground tracking-wide mb-6"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Página Não Encontrada
        </h1>

        {/* Divider */}
        <div
          className="w-24 h-px mb-6"
          style={{
            background:
              'linear-gradient(90deg, transparent, var(--hextech-gold), transparent)'
          }}
        />

        {/* Description */}
        <p
          className="text-lg leading-relaxed max-w-md mb-10"
          style={{
            color: 'var(--muted-foreground)',
            fontFamily: 'var(--font-heading)'
          }}
        >
          Este invocador se perdeu no{' '}
          <span className="text-foreground/80 font-medium">
            Abismo dos Lamentos
          </span>
          . A página que você procura não existe ou foi movida.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-3 mb-12">
          <Link
            href="/championships"
            className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl text-sm font-bold tracking-wide transition-all duration-200 hover:scale-105 active:scale-95"
            style={{
              background: 'var(--hextech-blue)',
              color: 'oklch(0.98 0 0)',
              fontFamily: 'var(--font-heading)',
              boxShadow: '0 0 24px oklch(0.65 0.2 250 / 0.35)'
            }}
          >
            <Trophy size={15} />
            Ver Campeonatos
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl text-sm font-bold tracking-wide transition-all duration-200 hover:scale-105 active:scale-95"
            style={{
              background: 'transparent',
              color: 'var(--hextech-gold)',
              border: '1px solid oklch(0.78 0.16 85 / 0.4)',
              fontFamily: 'var(--font-heading)'
            }}
          >
            <Home size={15} />
            Início
          </Link>
        </div>

        {/* Error code */}
        <p
          className="text-xs uppercase tracking-wider"
          style={{
            fontFamily: 'var(--font-heading)',
            color: 'oklch(0.6 0.02 250 / 0.3)'
          }}
        >
          nexus_route_not_found
        </p>
      </div>
    </div>
  );
}
