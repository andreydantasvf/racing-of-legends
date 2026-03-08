import Link from 'next/link';
import { Home, Trophy, Swords } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-12 overflow-hidden">
      {/* Atmospheric background glows */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div
          className="absolute -top-48 -left-48 w-[700px] h-[700px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, oklch(0.65 0.2 250 / 0.18) 0%, transparent 65%)'
          }}
        />
        <div
          className="absolute -bottom-48 -right-48 w-[600px] h-[600px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, oklch(0.78 0.16 85 / 0.12) 0%, transparent 65%)'
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              'linear-gradient(oklch(0.93 0 0) 1px, transparent 1px), linear-gradient(90deg, oklch(0.93 0 0) 1px, transparent 1px)',
            backgroundSize: '56px 56px'
          }}
        />
      </div>

      <div className="relative w-full max-w-sm mx-auto">
        <div
          className="rounded-2xl border overflow-hidden"
          style={{
            background: 'oklch(0.18 0.02 260 / 0.88)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderColor: 'var(--arena-border)',
            boxShadow:
              '0 0 0 1px oklch(0.65 0.2 250 / 0.08), 0 0 48px oklch(0.65 0.2 250 / 0.07), 0 24px 64px oklch(0.08 0.02 260 / 0.7)'
          }}
        >
          {/* Top gradient bar */}
          <div
            className="h-1 w-full"
            style={{
              background:
                'linear-gradient(90deg, var(--hextech-blue-dark), var(--hextech-blue), var(--hextech-gold), var(--hextech-blue))'
            }}
          />

          <div className="p-8 md:p-10 flex flex-col items-center gap-7 text-center">
            {/* Icon */}
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{
                background: 'oklch(0.22 0.03 260)',
                color: 'var(--hextech-blue)',
                boxShadow: '0 0 24px oklch(0.65 0.2 250 / 0.18)'
              }}
            >
              <Swords size={28} strokeWidth={1.5} />
            </div>

            {/* 404 + title */}
            <div className="flex flex-col items-center gap-2">
              <span
                className="font-display font-bold leading-none select-none"
                style={{
                  fontSize: 'clamp(5.5rem, 22vw, 7.5rem)',
                  background:
                    'linear-gradient(135deg, var(--hextech-blue) 0%, var(--hextech-gold) 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  filter: 'drop-shadow(0 0 28px oklch(0.65 0.2 250 / 0.3))'
                }}
              >
                404
              </span>

              <h1 className="font-display font-bold text-xl text-foreground tracking-wide">
                Página não encontrada
              </h1>
            </div>

            {/* Divider */}
            <div className="w-full h-px bg-arena-border" />

            {/* Description */}
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Este invocador se perdeu no{' '}
              <span className="text-foreground/80 font-medium">
                Abismo dos Lamentos
              </span>
              . A página que você procura não existe ou foi movida.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 w-full">
              <Button asChild className="flex-1 gap-2">
                <Link href="/championships">
                  <Trophy size={15} />
                  Ver Campeonatos
                </Link>
              </Button>
              <Button asChild variant="outline" className="flex-1 gap-2">
                <Link href="/">
                  <Home size={15} />
                  Início
                </Link>
              </Button>
            </div>

            {/* Error code footnote */}
            <p className="text-xs font-mono text-muted-foreground/30 tracking-wider uppercase">
              nexus_route_not_found
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
