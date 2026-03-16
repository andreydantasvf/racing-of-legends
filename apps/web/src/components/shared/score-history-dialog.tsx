'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useUIStore } from '@/store/ui.store';
import { useMemberScores } from '@/queries/championship.queries';

function timeAgo(dateStr: string): string {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) return `${diffSec}s atrás`;

  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}min atrás`;

  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h atrás`;

  const diffDays = Math.floor(diffHrs / 24);
  if (diffDays < 7) return `${diffDays}d atrás`;

  const diffWeeks = Math.floor(diffDays / 7);
  if (diffWeeks < 4) return `${diffWeeks} sem. atrás`;

  const diffMonths = Math.floor(diffDays / 30);
  return `${diffMonths} mes${diffMonths !== 1 ? 'es' : ''} atrás`;
}

function ScoreChip({ label, value }: { label: string; value: number }) {
  return (
    <span className="text-xs px-1.5 py-0.5 rounded">
      {label}: {value >= 0 ? '+' : ''}
      {value.toFixed(1)}
    </span>
  );
}

interface ScoreHistoryDialogProps {
  championshipId: string;
}

export function ScoreHistoryDialog({
  championshipId
}: ScoreHistoryDialogProps) {
  const { scoreHistoryDialog, closeScoreHistory } = useUIStore();
  const { open, memberId } = scoreHistoryDialog;
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data, isLoading } = useMemberScores(championshipId, memberId ?? '', {
    page,
    limit
  });

  const entries = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  function handleOpenChange(isOpen: boolean) {
    if (!isOpen) {
      closeScoreHistory();
      setPage(1);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 gap-0 overflow-hidden">
        <div
          className="h-1 w-full"
          style={{
            background:
              'linear-gradient(90deg, var(--hextech-blue-dark), var(--hextech-blue), var(--hextech-gold), var(--hextech-blue))'
          }}
        />
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle>Histórico de partidas</DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] px-6">
          {isLoading ? (
            <div className="flex flex-col gap-3 pb-6">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-20 rounded-xl" />
              ))}
            </div>
          ) : entries.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-10">
              Nenhuma partida registrada
            </p>
          ) : (
            <div className="flex flex-col gap-3 pb-4">
              {entries.map(entry => {
                const { participant, match, breakdown } = entry;
                const durationMinutes = match.gameDuration / 60;
                const totalCs =
                  participant.totalMinionsKilled +
                  participant.neutralMinionsKilled;
                const csPerMin =
                  durationMinutes > 0 ? totalCs / durationMinutes : 0;
                return (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-arena-border bg-arena-surface p-3"
                  >
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`https://ddragon.leagueoflegends.com/cdn/15.1.1/img/champion/${participant.championName}.png`}
                        alt={participant.championName}
                        className="w-8 h-8 rounded-lg object-cover shrink-0"
                      />
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="text-sm font-medium">
                          {participant.championName}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {timeAgo(match.gameStartTime)}
                        </span>
                      </div>
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          participant.remake
                            ? 'bg-muted/40 text-muted-foreground border border-muted-foreground/30'
                            : participant.win
                              ? 'bg-positive/15 text-positive border border-positive/30'
                              : 'bg-negative/15 text-negative border border-negative/30'
                        }`}
                      >
                        {participant.remake
                          ? 'Remake'
                          : participant.win
                            ? 'V'
                            : 'D'}
                      </span>
                      <span className="font-mono font-bold text-sm text-hextech-gold">
                        {entry.points.toFixed(1)} pts
                      </span>
                    </div>

                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      <span>
                        <span className="text-positive">
                          {participant.kills}
                        </span>
                        /
                        <span className="text-negative">
                          {participant.deaths}
                        </span>
                        /
                        <span className="text-positive">
                          {participant.assists}
                        </span>
                      </span>
                      <span>{csPerMin.toFixed(1)} cs/min</span>
                      <span>{durationMinutes.toFixed(0)} min</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <ScoreChip label="K" value={breakdown.kills} />
                      <ScoreChip label="M" value={breakdown.deaths} />
                      <ScoreChip label="A" value={breakdown.assists} />
                      {!participant.remake &&
                        (participant.win ? (
                          <ScoreChip label="V" value={breakdown.win} />
                        ) : (
                          <ScoreChip label="D" value={breakdown.loss} />
                        ))}
                      <ScoreChip label="CS" value={breakdown.cs} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>

        {totalPages > 1 && (
          <div className="flex justify-between items-center px-6 py-4 border-t border-arena-border">
            <Button
              variant="ghost"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage(p => p - 1)}
            >
              <ChevronLeft size={16} />
              Anterior
            </Button>
            <span className="text-xs text-muted-foreground">
              Página {page} de {totalPages}
            </span>
            <Button
              variant="ghost"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage(p => p + 1)}
            >
              Próximo
              <ChevronRight size={16} />
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
