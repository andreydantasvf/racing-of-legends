'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription
} from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { EmptyState } from './empty-state';
import { UserAvatar } from './user-avatar';
import { useUIStore } from '@/store/ui.store';
import { useFriendships } from '@/queries/friendship.queries';
import {
  useChampionshipMembers,
  useInviteMember
} from '@/queries/championship.queries';
import { useSession } from '@/hooks/use-session';
import { Users } from 'lucide-react';

export function InviteMemberSheet() {
  const { inviteSheetOpen, inviteSheetChampionshipId, closeInviteSheet } =
    useUIStore();
  const championshipId = inviteSheetChampionshipId ?? '';

  const { data: session } = useSession();
  const currentUserId = session?.user.id ?? '';

  const { data: friendshipsData } = useFriendships();
  const { data: membersData } = useChampionshipMembers(championshipId);
  const { mutate: inviteMember } = useInviteMember(championshipId);

  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});

  const existingUserIds = new Set(
    (membersData?.data ?? [])
      .filter(m => m.inviteStatus !== 'DECLINED')
      .map(m => m.userId)
  );

  const eligibleFriends = (friendshipsData?.data ?? [])
    .map(f => ({
      friendship: f,
      friend: f.requester.id === currentUserId ? f.addressee : f.requester
    }))
    .filter(({ friend }) => !existingUserIds.has(friend.id));

  function handleInvite(userId: string) {
    setLoadingMap(prev => ({ ...prev, [userId]: true }));
    inviteMember(userId, {
      onSettled: () => setLoadingMap(prev => ({ ...prev, [userId]: false }))
    });
  }

  return (
    <Sheet
      open={inviteSheetOpen}
      onOpenChange={open => {
        if (!open) closeInviteSheet();
      }}
    >
      <SheetContent side="right" className="sm:w-[400px] flex flex-col p-0">
        <SheetHeader className="p-6 pb-4">
          <SheetTitle>Convidar membro</SheetTitle>
          <SheetDescription>
            Apenas amigos com conta Riot verificada
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="flex-1 px-6">
          {eligibleFriends.length === 0 ? (
            <EmptyState
              icon={<Users size={24} />}
              title="Nenhum amigo elegível para convite"
              description="Seus amigos precisam ter conta Riot verificada e não estar no campeonato"
            />
          ) : (
            <div className="flex flex-col gap-2 pb-6">
              {eligibleFriends.map(({ friendship, friend }) => {
                const isLoading = loadingMap[friend.id];
                return (
                  <div
                    key={friendship.id}
                    className="flex items-center gap-3 py-2"
                  >
                    <UserAvatar user={friend} size="md" />
                    <span className="flex-1 text-sm font-medium truncate">
                      {friend.name}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isLoading}
                      onClick={() => handleInvite(friend.id)}
                    >
                      {isLoading ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        'Convidar'
                      )}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
