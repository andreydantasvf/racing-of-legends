'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSession } from '@/hooks/use-session';

export default function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const { data: session, isPending } = useSession();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={
        scrolled
          ? {
              background: 'oklch(0.13 0.02 260 / 0.95)',
              backdropFilter: 'blur(12px)',
              borderBottom: '1px solid oklch(0.3 0.03 260)',
              boxShadow: '0 4px 24px oklch(0 0 0 / 0.3)'
            }
          : { background: 'transparent' }
      }
    >
      <div className="max-w-7xl mx-auto px-6 py-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Image
            src="/logo.png"
            alt="Racing of Legends"
            width={128}
            height={128}
          />
        </div>

        {isPending ? (
          <div
            className="px-5 py-2 rounded-lg w-32 h-9 opacity-0"
            aria-hidden="true"
          />
        ) : session ? (
          <Link
            href="/championships"
            className="px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200 hover:scale-105 active:scale-95"
            style={{
              background: 'var(--hextech-blue)',
              color: 'oklch(0.98 0 0)',
              fontFamily: 'var(--font-heading)',
              boxShadow: '0 0 16px oklch(0.65 0.2 250 / 0.35)'
            }}
          >
            Meus Campeonatos
          </Link>
        ) : (
          <Link
            href="/?login=1"
            className="px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200 hover:scale-105 active:scale-95"
            style={{
              background: 'var(--hextech-blue)',
              color: 'oklch(0.98 0 0)',
              fontFamily: 'var(--font-heading)',
              boxShadow: '0 0 16px oklch(0.65 0.2 250 / 0.35)'
            }}
          >
            Entrar →
          </Link>
        )}
      </div>
    </header>
  );
}
