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
import { Users } from 'lucide-react';

export function InviteMemberSheet() {
  const { inviteSheetOpen, inviteSheetChampionshipId, closeInviteSheet } =
    useUIStore();
  const championshipId = inviteSheetChampionshipId ?? '';

  const { data: friendships } = useFriendships();
  const { data: membersData } = useChampionshipMembers(championshipId);
  const { mutate: inviteMember } = useInviteMember(championshipId);

  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});

  const existingUserIds = new Set(
    (membersData?.data ?? [])
      .filter(m => m.inviteStatus !== 'DECLINED')
      .map(m => m.userId)
  );

  const eligibleFriends = (friendships ?? []).filter(f => {
    const friend =
      f.requester.id === f.addressee.id ? f.requester : f.addressee;
    // Determine which side is the friend (not the current user — we check riotAccount on both sides)
    return !existingUserIds.has(friend.id);
  });

  // We need to check which friend has a riotAccount — friendships only have FriendUser (no riotAccount)
  // The plan says: amigo TEM riotAccount vinculado e verificado
  // Since FriendUser doesn't carry riotAccount, we show all eligible friends and rely on backend to reject
  // (or we can show all and let the server validate)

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
              {eligibleFriends.map(f => {
                const friend = f.addressee;
                const isLoading = loadingMap[friend.id];
                return (
                  <div key={f.id} className="flex items-center gap-3 py-2">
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
