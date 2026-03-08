'use client';

import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { parseLocalDate } from '@/lib/date-utils';
import { Loader2, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  useMyPendingInvites,
  useAcceptInvite,
  useDeclineInvite
} from '@/queries/championship.queries';
import type { PendingInvite, Championship } from '@/types/championship.types';

const gameModeLabel: Record<string, string> = {
  RANKED_SOLO_5x5: 'Ranked Solo/Duo',
  RANKED_FLEX_5x5: 'Ranked Flex'
};

function ScoreChip({
  label,
  value,
  colorClass
}: {
  label: string;
  value: number;
  colorClass: string;
}) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-mono border ${colorClass}`}
    >
      {label}: {value >= 0 ? '+' : ''}
      {value}
    </span>
  );
}

function InviteCard({ invite }: { invite: PendingInvite }) {
  const { championship } = invite;
  const { mutate: accept, isPending: accepting } = useAcceptInvite();
  const { mutate: decline, isPending: declining } = useDeclineInvite();
  const isLoading = accepting || declining;

  function handleAccept() {
    accept(
      { championshipId: championship.id, memberId: invite.id },
      {
        onSuccess: () => toast.success('Convite aceito!'),
        onError: (err: unknown) =>
          toast.error(err instanceof Error ? err.message : 'Erro ao aceitar')
      }
    );
  }

  function handleDecline() {
    decline(
      { championshipId: championship.id, memberId: invite.id },
      {
        onSuccess: () => toast.success('Convite recusado.'),
        onError: (err: unknown) =>
          toast.error(err instanceof Error ? err.message : 'Erro ao recusar')
      }
    );
  }

  function formatDateRange(c: Championship) {
    const start = format(parseLocalDate(c.startDate), "d 'de' MMM", {
      locale: ptBR
    });
    if (!c.endDate) return `A partir de ${start}`;
    const end = format(parseLocalDate(c.endDate), "d 'de' MMM 'de' yyyy", {
      locale: ptBR
    });
    return `${start} — ${end}`;
  }

  return (
    <div
      className="rounded-2xl border flex flex-col gap-4 overflow-hidden"
      style={{
        background: 'var(--arena-surface)',
        borderColor: 'oklch(0.65 0.2 250 / 0.3)',
        boxShadow: '0 0 20px oklch(0.65 0.2 250 / 0.06)'
      }}
    >
      {/* Hextech top accent */}
      <div
        className="h-0.5 w-full"
        style={{
          background:
            'linear-gradient(90deg, var(--hextech-blue-dark), var(--hextech-blue), var(--hextech-gold), var(--hextech-blue))'
        }}
      />

      <div className="px-5 pb-5 flex flex-col gap-4">
        {/* Name + mode */}
        <div className="flex flex-col gap-1">
          <h3
            className="font-semibold text-base leading-tight"
            style={{
              fontFamily: 'var(--font-heading), serif',
              color: 'var(--hextech-gold)'
            }}
          >
            {championship.name}
          </h3>
          <p className="text-xs text-muted-foreground">
            {gameModeLabel[championship.gameMode] ?? championship.gameMode} ·{' '}
            {formatDateRange(championship)}
          </p>
        </div>

        {/* Score chips */}
        <div className="flex flex-wrap gap-1.5">
          <ScoreChip
            label="K"
            value={championship.killPoints}
            colorClass="bg-kills/10 text-kills border-kills/20"
          />
          <ScoreChip
            label="M"
            value={championship.deathPoints}
            colorClass="bg-deaths/10 text-deaths border-deaths/20"
          />
          <ScoreChip
            label="A"
            value={championship.assistPoints}
            colorClass="bg-assists/10 text-assists border-assists/20"
          />
          <ScoreChip
            label="V"
            value={championship.winPoints}
            colorClass="bg-win/10 text-win border-win/20"
          />
          <ScoreChip
            label="CS"
            value={championship.csPerMinPoints}
            colorClass="bg-cs/10 text-cs border-cs/20"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 mt-1">
          <Button
            variant="ghost"
            size="sm"
            disabled={isLoading}
            onClick={handleDecline}
            className="text-muted-foreground hover:text-foreground gap-1.5"
          >
            {declining ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <X size={13} />
            )}
            Recusar
          </Button>
          <Button
            size="sm"
            disabled={isLoading}
            onClick={handleAccept}
            className="gap-1.5 ml-auto border bg-win/15 text-win border-win/30 hover:bg-win/25"
          >
            {accepting ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <Check size={13} />
            )}
            Aceitar
          </Button>
        </div>
      </div>
    </div>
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
      <div className="h-4 w-3/4 rounded bg-muted" />
      <div className="h-3 w-1/2 rounded bg-muted" />
      <div className="flex gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-6 w-12 rounded-full bg-muted" />
        ))}
      </div>
      <div className="flex gap-2 mt-1">
        <div className="h-8 w-20 rounded bg-muted" />
        <div className="h-8 w-24 rounded bg-muted ml-auto" />
      </div>
    </div>
  );
}

export function PendingInvites() {
  const { data: invites, isLoading } = useMyPendingInvites();

  if (isLoading) {
    return (
      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
            Convites pendentes
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </section>
    );
  }

  if (!invites || invites.length === 0) return null;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          Convites pendentes
        </h2>
        <span
          className="rounded-full px-2 py-0.5 text-xs font-bold"
          style={{
            background: 'oklch(0.75 0.18 85 / 0.15)',
            color: 'var(--hextech-gold)',
            border: '1px solid oklch(0.75 0.18 85 / 0.3)'
          }}
        >
          {invites.length}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {invites.map(invite => (
          <InviteCard key={invite.id} invite={invite} />
        ))}
      </div>
    </section>
  );
}
