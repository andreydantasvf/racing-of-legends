'use client';

import Image from 'next/image';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Loader2, Check, X, Swords } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { parseLocalDate } from '@/lib/date-utils';
import {
  useMyPendingInvites,
  useAcceptInvite,
  useDeclineInvite
} from '@/queries/championship.queries';
import type { PendingInvite, Championship } from '@/types/championship.types';

const DDRAGON_VERSION = '15.1.1';

const gameModeLabel: Record<string, string> = {
  RANKED_SOLO_5x5: 'Solo/Duo',
  RANKED_FLEX_5x5: 'Flex 5v5'
};

function profileIconUrl(profileIconId: number) {
  return `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VERSION}/img/profileicon/${profileIconId}.png`;
}

function formatDateRange(c: Championship): string {
  const endFmt = c.endDate
    ? format(parseLocalDate(c.endDate), "d 'de' MMM yyyy", { locale: ptBR })
    : null;

  if (!c.startDate) return endFmt ? `Encerra em ${endFmt}` : '';

  const startFmt = format(parseLocalDate(c.startDate), "d 'de' MMM", {
    locale: ptBR
  });
  if (!endFmt) return `A partir de ${startFmt}`;
  return `${startFmt} — ${endFmt}`;
}

function InviterAvatar({ invite }: { invite: PendingInvite }) {
  const { invitedBy } = invite;
  const iconId = invitedBy.riotAccount?.profileIconId;
  const src = invitedBy.image;
  const initials = invitedBy.name
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (src) {
    return (
      <div
        className="relative w-12 h-12 rounded-full overflow-hidden shrink-0"
        style={{
          boxShadow:
            '0 0 0 2px oklch(0.65 0.2 250 / 0.5), 0 0 12px oklch(0.65 0.2 250 / 0.3)'
        }}
      >
        <img src={src} alt={invitedBy.name} className="object-cover" />
      </div>
    );
  }

  return (
    <div
      className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 text-sm font-bold"
      style={{
        background:
          'linear-gradient(135deg, var(--hextech-blue-dark), var(--hextech-blue))',
        boxShadow:
          '0 0 0 2px oklch(0.65 0.2 250 / 0.5), 0 0 12px oklch(0.65 0.2 250 / 0.3)'
      }}
    >
      {initials}
    </div>
  );
}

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
      className={`rounded-full px-2 py-0.5 text-xs font-mono border ${colorClass}`}
    >
      {label}:{value >= 0 ? '+' : ''}
      {value}
    </span>
  );
}

function InviteCard({ invite }: { invite: PendingInvite }) {
  const { championship, invitedBy } = invite;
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

  const riotId = invitedBy.riotAccount
    ? `${invitedBy.riotAccount.gameName}#${invitedBy.riotAccount.tagLine}`
    : null;

  return (
    <div
      className="rounded-2xl border overflow-hidden flex flex-col"
      style={{
        background: 'var(--arena-surface)',
        borderColor: 'oklch(0.65 0.2 250 / 0.25)',
        boxShadow:
          '0 0 0 1px oklch(0.65 0.2 250 / 0.08), 0 8px 32px oklch(0.08 0.02 260 / 0.4)'
      }}
    >
      {/* Hextech gradient accent */}
      <div
        className="h-px w-full"
        style={{
          background:
            'linear-gradient(90deg, transparent, var(--hextech-blue), var(--hextech-gold), var(--hextech-blue), transparent)'
        }}
      />

      <div className="p-5 flex flex-col gap-4">
        {/* Inviter row */}
        <div className="flex items-center gap-3">
          <InviterAvatar invite={invite} />
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-sm font-semibold leading-tight truncate">
              {invitedBy.name}
            </span>
            {riotId && (
              <span
                className="text-xs font-mono truncate"
                style={{ color: 'var(--hextech-blue)' }}
              >
                {riotId}
              </span>
            )}
          </div>
          <div
            className="ml-auto flex items-center gap-1.5 rounded-full px-2.5 py-1 shrink-0"
            style={{
              background: 'oklch(0.65 0.2 250 / 0.08)',
              border: '1px solid oklch(0.65 0.2 250 / 0.2)'
            }}
          >
            <Swords
              size={11}
              style={{ color: 'var(--hextech-blue)', opacity: 0.8 }}
            />
            <span
              className="text-xs"
              style={{ color: 'var(--hextech-blue)', opacity: 0.8 }}
            >
              convite
            </span>
          </div>
        </div>

        {/* Divider */}
        <div
          className="h-px w-full"
          style={{ background: 'oklch(1 0 0 / 0.06)' }}
        />

        {/* Championship info */}
        <div className="flex flex-col gap-1.5">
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
            label="D"
            value={championship.lossPoints}
            colorClass="bg-loss/10 text-loss border-loss/20"
          />
          <ScoreChip
            label="CS"
            value={championship.csPerMinPoints}
            colorClass="bg-cs/10 text-cs border-cs/20"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-1">
          <Button
            variant="ghost"
            size="sm"
            disabled={isLoading}
            onClick={handleDecline}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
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
      {/* Inviter row skeleton */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-muted shrink-0" />
        <div className="flex flex-col gap-1.5 flex-1">
          <div className="h-3.5 w-28 rounded bg-muted" />
          <div className="h-3 w-20 rounded bg-muted" />
        </div>
      </div>
      <div className="h-px bg-muted" />
      {/* Championship info skeleton */}
      <div className="flex flex-col gap-2">
        <div className="h-4 w-3/4 rounded bg-muted" />
        <div className="h-3 w-1/2 rounded bg-muted" />
      </div>
      {/* Chips skeleton */}
      <div className="flex gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-6 w-10 rounded-full bg-muted" />
        ))}
      </div>
      {/* Buttons skeleton */}
      <div className="flex gap-2 pt-1">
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
        <SectionHeader count={null} />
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
      <SectionHeader count={invites.length} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {invites.map(invite => (
          <InviteCard key={invite.id} invite={invite} />
        ))}
      </div>
    </section>
  );
}

function SectionHeader({ count }: { count: number | null }) {
  return (
    <div className="flex items-center gap-2">
      <h2 className="text-xs font-medium text-muted-foreground uppercase tracking-widest">
        Convites pendentes
      </h2>
      {count !== null && (
        <span
          className="rounded-full px-2 py-0.5 text-xs font-bold tabular-nums"
          style={{
            background: 'oklch(0.75 0.18 85 / 0.15)',
            color: 'var(--hextech-gold)',
            border: '1px solid oklch(0.75 0.18 85 / 0.3)'
          }}
        >
          {count}
        </span>
      )}
    </div>
  );
}
