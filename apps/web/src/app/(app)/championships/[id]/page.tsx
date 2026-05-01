'use client';

import { use } from 'react';
import Link from 'next/link';
import { ArrowLeft, Settings } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useChampionship } from '@/queries/championship.queries';
import { useSession } from '@/hooks/use-session';
import { ChampionshipHeader } from './_components/championship-header';
import { Leaderboard } from './_components/leaderboard';
import { InviteMemberSheet } from '@/components/shared/invite-member-sheet';
import { ScoreHistoryDialog } from '@/components/shared/score-history-dialog';
import { notFound } from 'next/navigation';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ChampionshipDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const { data: session } = useSession();
  const { data: championship, isLoading, isError } = useChampionship(id);

  const currentUserId = session?.user.id ?? '';
  const isOwner = championship?.ownerId === currentUserId;

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto p-6 md:p-8 flex flex-col gap-8">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-56 rounded-2xl" />
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!championship) {
    return notFound();
  }

  if (isError) {
    return (
      <div className="max-w-5xl mx-auto p-6 md:p-8">
        <p className="text-sm text-muted-foreground">
          Ocorreu um problema ao carregar o campeonato. Por favor, tente
          novamente mais tarde.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6 md:p-8 flex flex-col gap-8">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/championships"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft size={14} />
            Campeonatos
          </Link>
        </div>

        {isOwner && (
          <Link
            href={`/championships/${id}/settings`}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <Settings size={14} />
            Configurações
          </Link>
        )}
      </div>

      {/* Header card */}
      <ChampionshipHeader
        championship={championship}
        currentUserId={currentUserId}
      />

      {/* Leaderboard */}
      <Leaderboard
        championshipId={id}
        championshipStatus={championship.status}
        currentUserId={currentUserId}
        isOwner={isOwner}
      />

      {/* Global overlays */}
      <InviteMemberSheet />
      <ScoreHistoryDialog championshipId={id} />
    </div>
  );
}
