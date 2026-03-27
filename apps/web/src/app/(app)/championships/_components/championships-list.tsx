'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Trophy, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { parseLocalDate } from '@/lib/date-utils';
import {
  useChampionships,
  championshipKeys
} from '@/queries/championship.queries';
import { EmptyState } from '@/components/shared/empty-state';
import { RefreshButton } from '@/components/shared/refresh-button';
import { StatusFilterPanel } from './status-filter-panel';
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
    className: 'bg-neutral/15 text-neutral border-neutral/20',
    dotClass: 'bg-neutral'
  },
  ACTIVE: {
    label: 'Em Andamento',
    className: 'bg-positive/15 text-positive border-positive/20',
    dotClass: 'bg-positive animate-pulse'
  },
  FINISHED: {
    label: 'Finalizado',
    className: 'bg-negative/15 text-negative border-negative/20',
    dotClass: 'bg-negative'
  }
};

const gameModeLabel: Record<string, string> = {
  RANKED_SOLO_5x5: 'Ranked Solo/Duo',
  RANKED_FLEX_5x5: 'Ranked Flex'
};

function StatusBadge({ status }: { status: ChampionshipStatus }) {
  const cfg = statusConfig[status];
  return (
    <Badge className={`gap-1.5 text-xs font-medium border ${cfg.className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dotClass}`} />
      {cfg.label}
    </Badge>
  );
}

function formatDateRange(start: string | null, end: string | null): string {
  const endFmt = end
    ? format(parseLocalDate(end), 'd MMM yyyy', { locale: ptBR })
    : null;

  if (!start) return endFmt ? `Encerra em ${endFmt}` : '';

  const startFmt = format(parseLocalDate(start), 'd MMM', { locale: ptBR });
  if (!endFmt) return `A partir de ${startFmt}`;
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
      <div className="h-3 w-1/2 rounded bg-muted mt-auto" />
    </div>
  );
}

export function ChampionshipsList() {
  const { data, isLoading, isError } = useChampionships();
  const [selectedStatuses, setSelectedStatuses] = useState<
    ChampionshipStatus[]
  >(['DRAFT', 'ACTIVE', 'FINISHED']);

  const statusCounts = useMemo(() => {
    const initial: Record<ChampionshipStatus, number> = {
      DRAFT: 0,
      ACTIVE: 0,
      FINISHED: 0
    };

    if (!data?.data) return initial;

    return data.data.reduce((acc, championship) => {
      acc[championship.status] += 1;
      return acc;
    }, initial);
  }, [data?.data]);

  const totalChampionships = data?.data?.length ?? 0;

  const filteredChampionships = useMemo(() => {
    if (!data?.data) return [];
    if (selectedStatuses.length === 0) return [];
    return data.data.filter(championship =>
      selectedStatuses.includes(championship.status)
    );
  }, [data?.data, selectedStatuses]);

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
        <div className="flex items-center gap-3">
          <RefreshButton queryKeys={[championshipKeys.all]} size="sm" />
          <Button asChild className="gap-2">
            <Link href="/championships/new">
              <Plus size={16} />
              Criar
            </Link>
          </Button>
        </div>
      </div>

      {/* Status Filter */}
      <StatusFilterPanel
        selectedStatuses={selectedStatuses}
        onStatusChange={setSelectedStatuses}
        statusCounts={statusCounts}
        allCount={totalChampionships}
      />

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
      {!isLoading &&
        !isError &&
        (!data || filteredChampionships.length === 0) && (
          <EmptyState
            icon={<Trophy size={28} />}
            title={
              selectedStatuses.length === 3
                ? 'Nenhum campeonato ainda'
                : 'Nenhum campeonato neste status'
            }
            description={
              selectedStatuses.length === 3
                ? 'Crie seu primeiro campeonato e convide seus amigos para competir.'
                : 'Mude o filtro ou crie um novo campeonato.'
            }
            action={{ label: '+ Criar campeonato', href: '/championships/new' }}
          />
        )}

      {/* Grid */}
      {!isLoading && data && filteredChampionships.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredChampionships.map(championship => (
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
