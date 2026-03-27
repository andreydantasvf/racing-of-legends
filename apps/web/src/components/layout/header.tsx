'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Menu, LogOut, ChevronDown, User } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { useUIStore } from '@/stores/ui.store';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';

const pageTitles: Record<string, string> = {
  '/championships': 'Campeonatos',
  '/friends': 'Amigos',
  '/profile': 'Perfil'
};

interface HeaderUser {
  name: string;
  email: string;
  image?: string | null;
}

export function Header({ user }: { user: HeaderUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const { toggleSidebar } = useUIStore();

  const pageTitle =
    Object.entries(pageTitles).find(([path]) =>
      pathname.startsWith(path)
    )?.[1] ?? 'Racing of Legends';

  const initials = user.name
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  async function handleSignOut() {
    await authClient.signOut({
      fetchOptions: { onSuccess: () => router.push('/login') }
    });
  }

  return (
    <header
      className="sticky top-0 z-30 flex items-center h-16 px-4 md:px-6 gap-4 border-b"
      style={{
        background: 'oklch(0.13 0.02 260 / 0.85)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderColor: 'var(--arena-border)'
      }}
    >
      {/* Mobile hamburger */}
      <button
        onClick={toggleSidebar}
        className="md:hidden flex items-center justify-center w-9 h-9 rounded-lg text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        style={{ background: 'oklch(0.22 0.03 260 / 0)' }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLElement).style.background =
            'oklch(0.22 0.03 260)';
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLElement).style.background =
            'oklch(0.22 0.03 260 / 0)';
        }}
        aria-label="Abrir menu"
      >
        <Menu size={20} />
      </button>

      {/* Page title */}
      <h1
        className="text-base font-semibold flex-1"
        style={{ fontFamily: 'var(--font-heading), sans-serif' }}
      >
        {pageTitle}
      </h1>

      {/* User menu */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-2 rounded-xl px-2 py-1.5 transition-all duration-200 cursor-pointer outline-none">
            <Avatar className="w-8 h-8">
              <AvatarImage src={user.image ?? undefined} alt={user.name} />
              <AvatarFallback
                className="text-xs font-bold"
                style={{
                  background:
                    'linear-gradient(135deg, oklch(0.35 0.15 250), oklch(0.28 0.12 270))',
                  color: 'var(--hextech-gold-light)'
                }}
              >
                {initials}
              </AvatarFallback>
            </Avatar>
            <span className="hidden sm:block text-sm font-medium max-w-[120px] truncate">
              {user.name.split(' ')[0]}
            </span>
            <ChevronDown size={14} className="text-muted-foreground" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          className="w-56"
          style={{
            background: 'var(--arena-surface)',
            borderColor: 'var(--arena-border)'
          }}
        >
          <DropdownMenuLabel className="flex flex-col gap-0.5">
            <span className="font-medium truncate">{user.name}</span>
            <span className="text-xs font-normal text-muted-foreground truncate">
              {user.email}
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator
            style={{ background: 'var(--arena-border)' }}
          />
          <DropdownMenuItem
            onClick={() => void router.push('/profile')}
            className="gap-2 cursor-pointer"
          >
            <User size={14} />
            Perfil
          </DropdownMenuItem>
          <DropdownMenuSeparator
            style={{ background: 'var(--arena-border)' }}
          />
          <DropdownMenuItem
            onClick={handleSignOut}
            className="gap-2 cursor-pointer text-destructive focus:text-destructive"
          >
            <LogOut size={14} />
            Sair
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
