'use client';

import { useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { UserAvatar } from './user-avatar';
import type {
  ChampionshipMember,
  ChampionshipStatus
} from '@/types/championship.types';

interface MemberCardProps {
  member: ChampionshipMember;
  rank: number;
  isOwner: boolean;
  isCurrentUser: boolean;
  isFriend: boolean;
  isRequestSent: boolean;
  championshipId: string;
  championshipStatus: ChampionshipStatus;
  onRemove: (memberId: string) => void;
  onViewScores: (memberId: string) => void;
  onLeave: (memberId: string) => void;
  onAddFriend: (memberId: string) => void;
}

const rankStyles: Record<number, { text: string; border: string }> = {
  1: {
    text: 'text-hextech-gold font-bold',
    border: 'border-l-4 border-hextech-gold'
  },
  2: { text: 'text-slate-300', border: 'border-l-4 border-slate-400' },
  3: { text: 'text-amber-600', border: 'border-l-4 border-amber-700' }
};

function getRankStyle(rank: number) {
  return (
    rankStyles[rank] ?? {
      text: 'text-muted-foreground',
      border: 'border-l-4 border-arena-border'
    }
  );
}

export function MemberCard({
  member,
  rank,
  isOwner,
  isCurrentUser,
  isFriend,
  isRequestSent,
  championshipStatus,
  onRemove,
  onViewScores,
  onLeave,
  onAddFriend
}: MemberCardProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'remove' | 'leave' | null>(
    null
  );
  const { text: rankText, border } = getRankStyle(rank);
  const { user, riotAccount } = member;

  function handleConfirm() {
    if (confirmAction === 'remove') onRemove(member.id);
    if (confirmAction === 'leave') onLeave(member.id);
    setConfirmOpen(false);
  }

  return (
    <>
      <div
        className={`flex items-center gap-4 p-4 bg-arena-surface rounded-xl border border-arena-border ${border}`}
      >
        <span
          className={`w-8 text-center font-heading font-bold text-base ${rankText}`}
        >
          {rank}
        </span>

        <UserAvatar user={user} riotAccount={riotAccount} size="md" />

        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm truncate">{user.name}</p>
          {riotAccount ? (
            <p className="text-xs text-muted-foreground font-mono truncate">
              {riotAccount.gameName}#{riotAccount.tagLine}
            </p>
          ) : null}
          {member.inviteStatus === 'PENDING' && (
            <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs border bg-hextech-gold/15 text-hextech-gold border-hextech-gold/30 mt-1">
              Pendente
            </span>
          )}
          {member.inviteStatus === 'DECLINED' && (
            <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs border bg-loss/15 text-loss border-loss/30 mt-1">
              Recusado
            </span>
          )}
        </div>

        <span className="font-mono font-bold text-lg text-hextech-gold shrink-0">
          {member.totalPoints.toFixed(1)}
        </span>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="shrink-0 h-8 w-8">
              <MoreHorizontal size={16} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onViewScores(member.id)}>
              Ver partidas
            </DropdownMenuItem>
            {!isCurrentUser && !isFriend && !isRequestSent && (
              <DropdownMenuItem onClick={() => onAddFriend(member.userId)}>
                Adicionar amigo
              </DropdownMenuItem>
            )}
            {!isCurrentUser && !isFriend && isRequestSent && (
              <DropdownMenuItem disabled>Solicitação enviada</DropdownMenuItem>
            )}
            {isOwner && !isCurrentUser && championshipStatus !== 'FINISHED' && (
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => {
                  setConfirmAction('remove');
                  setConfirmOpen(true);
                }}
              >
                Remover membro
              </DropdownMenuItem>
            )}
            {isCurrentUser && !isOwner && championshipStatus !== 'FINISHED' && (
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => {
                  setConfirmAction('leave');
                  setConfirmOpen(true);
                }}
              >
                Sair do campeonato
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAction === 'remove'
                ? 'Remover membro?'
                : 'Sair do campeonato?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction === 'remove'
                ? 'Este membro será removido do campeonato. Esta ação não pode ser desfeita.'
                : 'Você sairá do campeonato e perderá seu histórico de pontos. Esta ação não pode ser desfeita.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirm}
              className="bg-destructive hover:bg-destructive/90"
            >
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
