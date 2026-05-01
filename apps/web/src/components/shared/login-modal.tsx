'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import Image from 'next/image';
import { X } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { useSession } from '@/hooks/use-session';
import { Dialog, DialogOverlay, DialogPortal } from '@/components/ui/dialog';

function GoogleIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
        fill="#4285F4"
      />
      <path
        d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
        fill="#34A853"
      />
      <path
        d="M3.964 10.707A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.707V4.961H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.039l3.007-2.332z"
        fill="#FBBC05"
      />
      <path
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.961L3.964 7.293C4.672 5.163 6.656 3.58 9 3.58z"
        fill="#EA4335"
      />
    </svg>
  );
}

function DiscordIcon() {
  return (
    <svg
      width="20"
      height="15"
      viewBox="0 0 20 15"
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M16.93 1.33A16.46 16.46 0 0 0 12.86 0c-.18.33-.4.77-.54 1.12a15.26 15.26 0 0 0-4.64 0A11.94 11.94 0 0 0 7.13 0a16.54 16.54 0 0 0-4.07 1.34A17.47 17.47 0 0 0 .06 11.37a16.6 16.6 0 0 0 5.07 2.57c.41-.56.77-1.15 1.08-1.77a10.77 10.77 0 0 1-1.7-.82c.14-.1.28-.21.42-.32a11.84 11.84 0 0 0 10.14 0c.13.11.28.22.42.32-.54.32-1.11.6-1.7.82.31.62.67 1.21 1.08 1.77a16.54 16.54 0 0 0 5.08-2.57 17.43 17.43 0 0 0-2.99-10.04zM6.68 9.3c-1 0-1.83-.93-1.83-2.07s.8-2.07 1.83-2.07c1.02 0 1.85.93 1.83 2.07 0 1.14-.81 2.07-1.83 2.07zm6.64 0c-1.01 0-1.83-.93-1.83-2.07s.8-2.07 1.83-2.07c1.02 0 1.84.93 1.83 2.07 0 1.14-.8 2.07-1.83 2.07z" />
    </svg>
  );
}

function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={`inline-block w-4 h-4 border-2 rounded-full animate-spin ${className}`}
    />
  );
}

export function LoginModal() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [loadingProvider, setLoadingProvider] = useState<
    'google' | 'discord' | null
  >(null);

  const isOpen = searchParams.get('login') === '1';

  useEffect(() => {
    if (isOpen && !isPending && session) {
      router.replace('/championships');
    }
  }, [isOpen, isPending, session, router]);

  function handleClose() {
    router.replace(pathname, { scroll: false });
  }

  async function signIn(provider: 'google' | 'discord') {
    setLoadingProvider(provider);
    await authClient.signIn.social({
      provider,
      callbackURL: `${window.location.origin}/championships`
    });
  }

  if (!isPending && session) return null;

  return (
    <Dialog open={isOpen} onOpenChange={open => !open && handleClose()}>
      <DialogPortal>
        <DialogOverlay />
        <div
          className="fixed top-[50%] left-[50%] z-50 w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] sm:max-w-sm overflow-hidden rounded-2xl outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
          data-state={isOpen ? 'open' : 'closed'}
          style={{
            background: 'oklch(0.18 0.02 260 / 0.92)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid var(--arena-border)',
            boxShadow:
              '0 0 0 1px oklch(0.65 0.2 250 / 0.1), 0 0 48px oklch(0.65 0.2 250 / 0.08), 0 24px 64px oklch(0.08 0.02 260 / 0.75)'
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Entrar no Racing of Legends"
        >
          {/* Gradient top bar */}
          <div
            className="h-1 w-full flex-shrink-0"
            style={{
              background:
                'linear-gradient(90deg, var(--hextech-blue-dark), var(--hextech-blue), var(--hextech-gold), var(--hextech-blue))'
            }}
          />

          {/* Close button */}
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 cursor-pointer"
            style={{
              color: 'var(--muted-foreground)',
              background: 'oklch(0.22 0.03 260 / 0)'
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.background =
                'oklch(0.22 0.03 260)';
              (e.currentTarget as HTMLElement).style.color =
                'var(--foreground)';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.background =
                'oklch(0.22 0.03 260 / 0)';
              (e.currentTarget as HTMLElement).style.color =
                'var(--muted-foreground)';
            }}
            aria-label="Fechar"
          >
            <X size={16} />
          </button>

          {/* Content */}
          <div className="p-8 flex flex-col gap-8">
            {/* Logo */}
            <div className="flex flex-col items-center gap-3">
              <Image
                src="/logo.png"
                alt="Racing of Legends"
                width={165}
                height={73}
                priority
                className="object-contain"
              />
              <p
                className="text-sm"
                style={{
                  color: 'var(--muted-foreground)',
                  fontFamily: 'var(--font-heading)'
                }}
              >
                Seu torneio de LoL entre amigos
              </p>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div
                className="flex-1 h-px"
                style={{ background: 'var(--arena-border)' }}
              />
              <span
                className="text-xs uppercase tracking-widest"
                style={{ color: 'oklch(0.6 0.02 250 / 0.6)' }}
              >
                Entrar com
              </span>
              <div
                className="flex-1 h-px"
                style={{ background: 'var(--arena-border)' }}
              />
            </div>

            {/* OAuth buttons */}
            <div className="flex flex-col gap-3">
              <button
                onClick={() => signIn('google')}
                disabled={loadingProvider !== null}
                className="flex items-center justify-center gap-3 w-full h-11 px-4 rounded-xl font-medium text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-white text-zinc-900 hover:bg-zinc-100 active:scale-[0.98]"
              >
                {loadingProvider === 'google' ? (
                  <Spinner className="border-zinc-400 border-t-zinc-600" />
                ) : (
                  <GoogleIcon />
                )}
                Entrar com Google
              </button>

              <button
                onClick={() => signIn('discord')}
                disabled={loadingProvider !== null}
                className="flex items-center justify-center gap-3 w-full h-11 px-4 rounded-xl font-medium text-sm text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer active:scale-[0.98]"
                style={{ background: '#5865F2' }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLButtonElement).style.background =
                    '#4752c4';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLButtonElement).style.background =
                    '#5865F2';
                }}
              >
                {loadingProvider === 'discord' ? (
                  <Spinner className="border-white/30 border-t-white" />
                ) : (
                  <DiscordIcon />
                )}
                Entrar com Discord
              </button>
            </div>

            <p
              className="text-center text-xs"
              style={{ color: 'oklch(0.6 0.02 250 / 0.5)' }}
            >
              Ao entrar, você concorda com os termos de uso
            </p>
          </div>
        </div>
      </DialogPortal>
    </Dialog>
  );
}
