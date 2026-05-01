'use client';

import { Users } from 'lucide-react';
import { toast } from 'sonner';
import { RefreshButton } from '@/components/shared/refresh-button';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { MemberCard } from '@/components/shared/member-card';
import { useUIStore } from '@/store/ui.store';
import {
  useChampionshipMembers,
  useRemoveMember,
  championshipKeys
} from '@/queries/championship.queries';
import {
  useFriendships,
  useSentFriendships,
  useCreateFriendship
} from '@/queries/friendship.queries';
import type { ChampionshipStatus } from '@/types/championship.types';

interface LeaderboardProps {
  championshipId: string;
  championshipStatus: ChampionshipStatus;
  currentUserId: string;
  isOwner: boolean;
}

export function Leaderboard({
  championshipId,
  championshipStatus,
  currentUserId,
  isOwner
}: LeaderboardProps) {
  const { openScoreHistory } = useUIStore();
  const { data, isLoading } = useChampionshipMembers(championshipId);
  const { mutate: removeMember } = useRemoveMember(championshipId);

  const { data: friendshipsData } = useFriendships();
  const { data: sentFriendshipsData } = useSentFriendships();
  const { mutate: createFriendship } = useCreateFriendship();

  const acceptedFriendIds = new Set(
    (friendshipsData?.data ?? []).map(f =>
      f.requester.id === currentUserId ? f.addressee.id : f.requester.id
    )
  );

  const sentFriendIds = new Set(
    (sentFriendshipsData?.data ?? []).map(f => f.addressee.id)
  );

  const members = (data?.data ?? [])
    .filter(m => m.inviteStatus === 'ACCEPTED')
    .sort((a, b) => b.totalPoints - a.totalPoints);

  // Include non-accepted members (PENDING/DECLINED) at the end without rank
  const pendingMembers = (data?.data ?? []).filter(
    m => m.inviteStatus !== 'ACCEPTED'
  );

  function handleRemove(memberId: string) {
    removeMember(memberId, {
      onSuccess: () => toast.success('Membro removido'),
      onError: (err: unknown) =>
        toast.error(err instanceof Error ? err.message : 'Erro ao remover')
    });
  }

  function handleAddFriend(memberId: string) {
    createFriendship(
      { addresseeId: memberId },
      {
        onSuccess: () => toast.success('Solicitação de amizade enviada'),
        onError: (err: unknown) =>
          toast.error(
            err instanceof Error ? err.message : 'Erro ao enviar solicitação'
          )
      }
    );
  }

  function handleLeave(memberId: string) {
    removeMember(memberId, {
      onSuccess: () => toast.success('Você saiu do campeonato'),
      onError: (err: unknown) =>
        toast.error(err instanceof Error ? err.message : 'Erro ao sair')
    });
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex justify-between">
        <h2
          className="text-lg font-bold"
          style={{ fontFamily: 'var(--font-heading), serif' }}
        >
          Classificação
        </h2>
        <RefreshButton
          queryKeys={[
            championshipKeys.detail(championshipId),
            championshipKeys.members(championshipId)
          ]}
          size="sm"
        />
      </div>

      {isLoading && (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl bg-arena-surface" />
          ))}
        </div>
      )}

      {!isLoading && members.length === 0 && pendingMembers.length === 0 && (
        <EmptyState
          icon={<Users size={28} />}
          title="Nenhum membro ainda"
          description="Convide amigos para começar o campeonato"
        />
      )}

      {!isLoading && (
        <div className="flex flex-col gap-3">
          {members.map((member, idx) => (
            <MemberCard
              key={member.id}
              member={member}
              rank={idx + 1}
              isOwner={isOwner}
              isCurrentUser={member.userId === currentUserId}
              isFriend={acceptedFriendIds.has(member.userId)}
              isRequestSent={sentFriendIds.has(member.userId)}
              championshipId={championshipId}
              championshipStatus={championshipStatus}
              onRemove={handleRemove}
              onViewScores={openScoreHistory}
              onLeave={handleLeave}
              onAddFriend={handleAddFriend}
            />
          ))}

          {pendingMembers.length > 0 && members.length > 0 && (
            <div className="h-px bg-arena-border my-1" />
          )}

          {pendingMembers.map((member, idx) => (
            <MemberCard
              key={member.id}
              member={member}
              rank={members.length + idx + 1}
              isOwner={isOwner}
              isCurrentUser={member.userId === currentUserId}
              isFriend={acceptedFriendIds.has(member.userId)}
              isRequestSent={sentFriendIds.has(member.userId)}
              championshipId={championshipId}
              championshipStatus={championshipStatus}
              onRemove={handleRemove}
              onViewScores={openScoreHistory}
              onLeave={handleLeave}
              onAddFriend={handleAddFriend}
            />
          ))}
        </div>
      )}
    </div>
  );
}
