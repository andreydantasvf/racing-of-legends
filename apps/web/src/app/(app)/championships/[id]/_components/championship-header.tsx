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
import { RefreshButton } from '@/components/shared/refresh-button';
import {
  useActivateChampionship,
  useFinishChampionship,
  championshipKeys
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

function ScoreChip({ label, value }: { label: string; value: number }) {
  const isPositive = value >= 0;
  const colorClass = isPositive
    ? 'bg-positive/10 text-positive border-positive/20'
    : 'bg-negative/10 text-negative border-negative/20';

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

  function formatDateRange(): string {
    const endFormatted = championship.endDate
      ? format(parseLocalDate(championship.endDate), "d 'de' MMM 'de' yyyy", {
          locale: ptBR
        })
      : null;

    if (!championship.startDate) {
      return endFormatted ? `Encerra em ${endFormatted}` : '';
    }

    const startFormatted = format(
      parseLocalDate(championship.startDate),
      "d 'de' MMM",
      { locale: ptBR }
    );

    if (!endFormatted) return `A partir de ${startFormatted}`;
    return `${startFormatted} — ${endFormatted}`;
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
          <ScoreChip label="Kills" value={championship.killPoints} />
          <ScoreChip label="Assist" value={championship.assistPoints} />
          <ScoreChip label="Vitória" value={championship.winPoints} />
          <ScoreChip label="CS" value={championship.csPerMinPoints} />
        </div>
        <div className="flex flex-wrap gap-2">
          <ScoreChip label="Mortes" value={championship.deathPoints} />
          <ScoreChip label="Derrota" value={championship.lossPoints} />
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
                      A data e hora atual serão registradas como início do
                      campeonato. Apenas partidas disputadas a partir deste
                      momento serão contabilizadas. Esta ação não pode ser
                      desfeita.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter className="justify-between">
                    <div className="flex gap-2">
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction onClick={handleActivate}>
                        Ativar
                      </AlertDialogAction>
                    </div>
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
                  <AlertDialogFooter className="justify-between">
                    <RefreshButton
                      queryKeys={[championshipKeys.members(championship.id)]}
                      size="sm"
                    />

                    <div className="flex gap-2">
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleFinish}
                        className="bg-destructive hover:bg-destructive/90"
                      >
                        Finalizar
                      </AlertDialogAction>
                    </div>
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
