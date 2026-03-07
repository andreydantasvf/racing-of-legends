'use client';

import Link from 'next/link';
import { Trophy, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useChampionships } from '@/queries/championship.queries';
import { EmptyState } from '@/components/shared/empty-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type {
  Championship,
  ChampionshipStatus
} from '@/types/championship.types';

const statusConfig: Record<
  ChampionshipStatus,
  { label: string; className: string; dotClass: string }
> = {
  DRAFT: {
    label: 'Rascunho',
    className: 'bg-muted text-muted-foreground border-transparent',
    dotClass: 'bg-muted-foreground'
  },
  ACTIVE: {
    label: 'Ativo',
    className: 'bg-win/15 text-win border-win/20',
    dotClass: 'bg-win animate-pulse'
  },
  FINISHED: {
    label: 'Finalizado',
    className: 'bg-accent/15 text-accent border-accent/20',
    dotClass: 'bg-accent'
  }
};

const gameModeLabel: Record<string, string> = {
  RANKED_SOLO_DUO: 'Ranked Solo/Duo',
  RANKED_FLEX: 'Ranked Flex',
  NORMAL: 'Normal',
  ARAM: 'ARAM'
};

const rankEmoji: Record<number, string> = { 1: '🏆', 2: '🥈', 3: '🥉' };

function StatusBadge({ status }: { status: ChampionshipStatus }) {
  const cfg = statusConfig[status];
  return (
    <Badge className={`gap-1.5 text-xs font-medium border ${cfg.className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dotClass}`} />
      {cfg.label}
    </Badge>
  );
}

function formatDateRange(start: string, end: string | null): string {
  const startFmt = format(new Date(start), 'd MMM', { locale: ptBR });
  if (!end) return `A partir de ${startFmt}`;
  const endFmt = format(new Date(end), 'd MMM yyyy', { locale: ptBR });
  return `${startFmt} — ${endFmt}`;
}

function ChampionshipCard({ championship }: { championship: Championship }) {
  return (
    <Link href={`/championships/${championship.id}`}>
      <div
        className="rounded-2xl border p-5 flex flex-col gap-4 cursor-pointer transition-all duration-200 h-full"
        style={{
          background: 'var(--arena-surface)',
          borderColor: 'var(--arena-border)'
        }}
        onMouseEnter={e => {
          const el = e.currentTarget as HTMLElement;
          el.style.borderColor = 'oklch(0.65 0.2 250 / 0.4)';
          el.style.boxShadow = '0 0 20px oklch(0.65 0.2 250 / 0.08)';
        }}
        onMouseLeave={e => {
          const el = e.currentTarget as HTMLElement;
          el.style.borderColor = 'var(--arena-border)';
          el.style.boxShadow = '';
        }}
      >
        {/* Status */}
        <div className="flex items-center justify-between">
          <StatusBadge status={championship.status} />
          <span className="text-xs text-muted-foreground">
            {championship.memberCount}{' '}
            {championship.memberCount === 1 ? 'membro' : 'membros'}
          </span>
        </div>

        {/* Name + mode */}
        <div className="flex flex-col gap-1">
          <h3 className="font-semibold text-base leading-tight line-clamp-2">
            {championship.name}
          </h3>
          <p className="text-xs text-muted-foreground">
            {gameModeLabel[championship.gameMode] ?? championship.gameMode}
          </p>
        </div>

        {/* Top 3 preview */}
        {championship.topMembers && championship.topMembers.length > 0 && (
          <div
            className="rounded-xl p-3 flex flex-col gap-2"
            style={{ background: 'oklch(0.13 0.02 260)' }}
          >
            {championship.topMembers.slice(0, 3).map(member => (
              <div
                key={member.userId}
                className="flex items-center gap-2 text-xs"
              >
                <span className="w-5 text-center shrink-0">
                  {rankEmoji[member.rank] ?? `#${member.rank}`}
                </span>
                <span className="flex-1 truncate text-muted-foreground">
                  {member.name}
                </span>
                <span
                  className="font-mono font-semibold shrink-0"
                  style={{ color: 'var(--hextech-gold)' }}
                >
                  {member.points.toFixed(1)}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Date range */}
        <p className="text-xs text-muted-foreground mt-auto">
          {formatDateRange(championship.startDate, championship.endDate)}
        </p>
      </div>
    </Link>
  );
}

function SkeletonCard() {
  return (
    <div
      className="rounded-2xl border p-5 flex flex-col gap-4 animate-pulse"
      style={{
        background: 'var(--arena-surface)',
        borderColor: 'var(--arena-border)'
      }}
    >
      <div className="h-5 w-20 rounded-full bg-muted" />
      <div className="flex flex-col gap-2">
        <div className="h-4 w-3/4 rounded bg-muted" />
        <div className="h-3 w-1/3 rounded bg-muted" />
      </div>
      <div
        className="rounded-xl p-3 flex flex-col gap-2"
        style={{ background: 'oklch(0.13 0.02 260)' }}
      >
        {[1, 2, 3].map(i => (
          <div key={i} className="h-3 rounded bg-muted" />
        ))}
      </div>
      <div className="h-3 w-1/2 rounded bg-muted" />
    </div>
  );
}

export function ChampionshipsList() {
  const { data, isLoading, isError } = useChampionships();

  return (
    <div className="flex flex-col gap-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h2
            className="text-2xl font-bold"
            style={{ fontFamily: 'var(--font-heading), sans-serif' }}
          >
            Meus campeonatos
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Gerencie e acompanhe seus torneios
          </p>
        </div>
        <Button asChild className="gap-2">
          <Link href="/championships/new">
            <Plus size={16} />
            Criar
          </Link>
        </Button>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {/* Error */}
      {isError && (
        <div
          className="rounded-2xl border p-6 text-center"
          style={{
            borderColor: 'oklch(0.6 0.22 25 / 0.3)',
            background: 'oklch(0.6 0.22 25 / 0.05)'
          }}
        >
          <p className="text-sm text-muted-foreground">
            Não foi possível carregar os campeonatos. Tente novamente.
          </p>
        </div>
      )}

      {/* Empty */}
      {!isLoading && !isError && (!data || data.data.length === 0) && (
        <EmptyState
          icon={<Trophy size={28} />}
          title="Nenhum campeonato ainda"
          description="Crie seu primeiro campeonato e convide seus amigos para competir."
          action={{ label: '+ Criar campeonato', href: '/championships/new' }}
        />
      )}

      {/* Grid */}
      {!isLoading && data && data.data.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {data.data.map(championship => (
            <ChampionshipCard
              key={championship.id}
              championship={championship}
            />
          ))}
        </div>
      )}
    </div>
  );
}
