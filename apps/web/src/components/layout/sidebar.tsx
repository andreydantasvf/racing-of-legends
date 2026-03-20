'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Trophy, Users, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/stores/ui.store';

const navItems = [
  { href: '/championships', label: 'Campeonatos', icon: Trophy },
  { href: '/friends', label: 'Amigos', icon: Users },
  { href: '/profile', label: 'Perfil', icon: User }
];

function NavItem({
  href,
  label,
  icon: Icon,
  active,
  onClick
}: {
  href: string;
  label: string;
  icon: React.ElementType;
  active: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        'group relative flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-200',
        active
          ? 'text-foreground'
          : 'text-muted-foreground hover:text-foreground'
      )}
      style={
        active
          ? {
              background: 'oklch(0.65 0.2 250 / 0.12)',
              boxShadow: 'inset 3px 0 0 var(--hextech-blue)'
            }
          : undefined
      }
      onMouseEnter={e => {
        if (!active)
          (e.currentTarget as HTMLElement).style.background =
            'oklch(0.65 0.2 250 / 0.06)';
      }}
      onMouseLeave={e => {
        if (!active) (e.currentTarget as HTMLElement).style.background = '';
      }}
    >
      <Icon
        size={18}
        className={cn(
          'shrink-0 transition-colors',
          active
            ? 'text-primary'
            : 'text-muted-foreground group-hover:text-foreground'
        )}
      />
      {label}
    </Link>
  );
}

function SidebarContent({ onNavClick }: { onNavClick?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex flex-col h-full p-4 gap-2">
      {/* Logo */}
      <div className="flex items-center justify-center px-2 py-3 mb-2">
        <Link href="/championships">
          <Image
            src="/logo.png"
            alt="Racing of Legends"
            width={140}
            height={62}
            priority
            className="object-contain"
          />
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-3">
        {navItems.map(item => (
          <NavItem
            key={item.href}
            {...item}
            active={
              pathname === item.href || pathname.startsWith(item.href + '/')
            }
            onClick={onNavClick}
          />
        ))}
      </nav>
    </div>
  );
}

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen } = useUIStore();

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className="hidden md:flex flex-col w-[280px] shrink-0 h-screen sticky top-0 border-r"
        style={{
          background: 'var(--arena-surface)',
          borderColor: 'var(--arena-border)'
        }}
      >
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden"
          style={{ background: 'oklch(0.08 0.02 260 / 0.7)' }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={cn(
          'fixed top-0 left-0 h-full w-[280px] z-50 md:hidden transition-transform duration-300 ease-in-out border-r',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        style={{
          background: 'var(--arena-surface)',
          borderColor: 'var(--arena-border)'
        }}
      >
        <SidebarContent onNavClick={() => setSidebarOpen(false)} />
      </aside>
    </>
  );
}
