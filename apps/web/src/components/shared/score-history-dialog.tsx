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
              {entries.map(entry => (
                <div
                  key={entry.id}
                  className="rounded-xl border border-arena-border bg-arena-surface p-3"
                >
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`https://ddragon.leagueoflegends.com/cdn/15.1.1/img/champion/${entry.champion}.png`}
                      alt={entry.champion}
                      className="w-8 h-8 rounded-lg object-cover shrink-0"
                    />
                    <span className="text-sm font-medium flex-1">
                      {entry.champion}
                    </span>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        entry.win
                          ? 'bg-win/15 text-win border border-win/30'
                          : 'bg-loss/15 text-loss border border-loss/30'
                      }`}
                    >
                      {entry.win ? 'V' : 'D'}
                    </span>
                    <span className="font-mono font-bold text-sm text-hextech-gold">
                      {entry.breakdown.total.toFixed(1)} pts
                    </span>
                  </div>

                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span>
                      <span className="text-kills">{entry.kills}</span>/
                      <span className="text-deaths">{entry.deaths}</span>/
                      <span className="text-assists">{entry.assists}</span>
                    </span>
                    <span>{entry.csPerMin.toFixed(1)} cs/min</span>
                    <span>{entry.durationMinutes.toFixed(0)} min</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <span className="text-xs px-1.5 py-0.5 rounded bg-kills/10 text-kills">
                      K: +{entry.breakdown.killPoints.toFixed(1)}
                    </span>
                    <span className="text-xs px-1.5 py-0.5 rounded bg-deaths/10 text-deaths">
                      M: {entry.breakdown.deathPoints.toFixed(1)}
                    </span>
                    <span className="text-xs px-1.5 py-0.5 rounded bg-assists/10 text-assists">
                      A: +{entry.breakdown.assistPoints.toFixed(1)}
                    </span>
                    <span className="text-xs px-1.5 py-0.5 rounded bg-win/10 text-win">
                      V: +{entry.breakdown.winPoints.toFixed(1)}
                    </span>
                    <span className="text-xs px-1.5 py-0.5 rounded bg-cs/10 text-cs">
                      CS: +{entry.breakdown.csPerMinPoints.toFixed(1)}
                    </span>
                  </div>
                </div>
              ))}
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
