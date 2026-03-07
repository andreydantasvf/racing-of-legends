'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';

export function UserDashboard() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();

  async function handleSignOut() {
    await authClient.signOut({
      fetchOptions: { onSuccess: () => router.push('/login') }
    });
  }

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <span
          className="w-8 h-8 rounded-full border-2 animate-spin"
          style={{
            borderColor: 'oklch(0.65 0.2 250 / 0.3)',
            borderTopColor: 'oklch(0.65 0.2 250)'
          }}
        />
      </div>
    );
  }

  if (!session) return null;

  const initials =
    session.user.name
      ?.split(' ')
      .map(n => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() ?? '?';

  return (
    <div className="min-h-screen p-6 sm:p-10">
      <div className="max-w-2xl mx-auto flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Image
            src="/logo.png"
            alt="Racing of Legends"
            width={120}
            height={53}
            priority
            className="object-contain"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={handleSignOut}
            className="cursor-pointer"
          >
            Sair
          </Button>
        </div>

        {/* User card */}
        <div
          className="rounded-2xl border p-6 flex items-center gap-5 transition-all duration-300"
          style={{
            background: 'var(--arena-surface)',
            borderColor: 'var(--arena-border)',
            boxShadow: '0 0 30px oklch(0.65 0.2 250 / 0.04)'
          }}
        >
          <Avatar className="w-16 h-16 shrink-0">
            <AvatarImage
              src={session.user.image ?? undefined}
              alt={session.user.name}
            />
            <AvatarFallback
              className="text-lg font-bold"
              style={{
                background:
                  'linear-gradient(135deg, oklch(0.35 0.15 250), oklch(0.28 0.12 270))',
                color: 'var(--hextech-gold-light)'
              }}
            >
              {initials}
            </AvatarFallback>
          </Avatar>

          <div className="flex flex-col gap-1 min-w-0">
            <p className="font-semibold text-lg truncate">
              {session.user.name}
            </p>
            <p className="text-sm truncate text-muted-foreground">
              {session.user.email}
            </p>
            <p className="text-xs font-mono text-muted-foreground/50 truncate">
              {session.user.id}
            </p>
          </div>
        </div>

        {/* Session token */}
        <div
          className="rounded-2xl border p-5 flex flex-col gap-3"
          style={{
            background: 'var(--arena-surface)',
            borderColor: 'var(--arena-border)'
          }}
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground/60">
            Token de sessão
          </p>
          <p
            className="text-xs font-mono break-all leading-relaxed"
            style={{ color: 'var(--hextech-blue)' }}
          >
            {session.session.token}
          </p>
        </div>

        {/* Raw session */}
        <div
          className="rounded-2xl border p-5 flex flex-col gap-3"
          style={{
            background: 'var(--arena-surface)',
            borderColor: 'var(--arena-border)'
          }}
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground/60">
            Payload da sessão
          </p>
          <pre className="text-xs font-mono text-muted-foreground overflow-auto whitespace-pre-wrap leading-relaxed">
            {JSON.stringify(session, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}
