'use client';

import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { parseLocalDate } from '@/lib/date-utils';
import { Loader2, UserPlus, Zap, CheckSquare } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/components/ui/alert-dialog';
import { StatusBadge } from '@/components/shared/status-badge';
import { useUIStore } from '@/store/ui.store';
import {
  useActivateChampionship,
  useFinishChampionship
} from '@/queries/championship.queries';
import type { Championship } from '@/types/championship.types';

interface ChampionshipHeaderProps {
  championship: Championship;
  currentUserId: string;
}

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

export function ChampionshipHeader({
  championship,
  currentUserId
}: ChampionshipHeaderProps) {
  const { openInviteSheet } = useUIStore();
  const { mutate: activate, isPending: activating } = useActivateChampionship();
  const { mutate: finish, isPending: finishing } = useFinishChampionship();

  const isOwner = championship.ownerId === currentUserId;
  const { status } = championship;

  function handleActivate() {
    activate(championship.id, {
      onSuccess: () => toast.success('Campeonato ativado!'),
      onError: (err: unknown) =>
        toast.error(err instanceof Error ? err.message : 'Erro ao ativar')
    });
  }

  function handleFinish() {
    finish(championship.id, {
      onSuccess: () => toast.success('Campeonato finalizado!'),
      onError: (err: unknown) =>
        toast.error(err instanceof Error ? err.message : 'Erro ao finalizar')
    });
  }

  function formatDateRange() {
    const start = format(parseLocalDate(championship.startDate), "d 'de' MMM", {
      locale: ptBR
    });
    if (!championship.endDate) return `A partir de ${start}`;
    const end = format(
      parseLocalDate(championship.endDate),
      "d 'de' MMM 'de' yyyy",
      { locale: ptBR }
    );
    return `${start} — ${end}`;
  }

  return (
    <div
      className="rounded-2xl border border-arena-border overflow-hidden"
      style={{
        boxShadow:
          '0 0 0 1px oklch(0.65 0.2 250 / 0.08), 0 24px 64px oklch(0.08 0.02 260 / 0.5)'
      }}
    >
      <div
        className="h-1 w-full"
        style={{
          background:
            'linear-gradient(90deg, var(--hextech-blue-dark), var(--hextech-blue), var(--hextech-gold), var(--hextech-blue))'
        }}
      />

      <div className="p-6 md:p-8 flex flex-col gap-4">
        {/* Top row */}
        <div className="flex items-start justify-between gap-4">
          <StatusBadge status={status} />
          <span className="text-sm text-muted-foreground">
            {championship.memberCount}{' '}
            {championship.memberCount === 1 ? 'membro' : 'membros'}
          </span>
        </div>

        {/* Name + subtitle */}
        <div>
          <h1
            className="font-bold text-2xl md:text-3xl leading-tight"
            style={{ fontFamily: 'var(--font-heading), serif' }}
          >
            {championship.name}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {gameModeLabel[championship.gameMode] ?? championship.gameMode} ·{' '}
            {formatDateRange()}
          </p>
        </div>

        {/* Score chips */}
        <div className="flex flex-wrap gap-2">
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
        {status !== 'FINISHED' && (
          <div className="flex flex-wrap gap-3 mt-1">
            {isOwner && status === 'DRAFT' && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button disabled={activating} className="gap-2">
                    {activating ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Zap size={14} />
                    )}
                    Ativar
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Ativar campeonato?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Ao ativar, as partidas começam a ser contabilizadas. Esta
                      ação não pode ser desfeita.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={handleActivate}>
                      Ativar
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}

            {isOwner && status === 'ACTIVE' && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    disabled={finishing}
                    className="gap-2"
                  >
                    {finishing ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <CheckSquare size={14} />
                    )}
                    Finalizar
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Finalizar campeonato?</AlertDialogTitle>
                    <AlertDialogDescription>
                      O campeonato será encerrado permanentemente e nenhuma nova
                      partida será contabilizada.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleFinish}
                      className="bg-destructive hover:bg-destructive/90"
                    >
                      Finalizar
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}

            {isOwner && (
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => openInviteSheet(championship.id)}
              >
                <UserPlus size={14} />
                Convidar
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
