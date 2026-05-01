'use client';

import { useState } from 'react';
import { Copy, Check, RefreshCw, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/shared/user-avatar';
import { useCurrentUser, userKeys } from '@/queries/user.queries';
import {
  useRiotAccount,
  useRefreshRiotAccount
} from '@/queries/riot-account.queries';
import type { Session } from '@/lib/session';

interface ProfileHeaderProps {
  user: Session['user'];
}

export function ProfileHeader({ user }: ProfileHeaderProps) {
  const [copied, setCopied] = useState(false);
  const { data: currentUser } = useCurrentUser();
  const { data: riotAccount } = useRiotAccount();
  const { mutate: refreshRiot, isPending: refreshing } =
    useRefreshRiotAccount();
  const queryClient = useQueryClient();

  // Usar dados do hook se disponível, senão usar prop do servidor
  const displayUser = currentUser || user;

  function handleCopy() {
    navigator.clipboard.writeText(displayUser.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleRefresh() {
    void queryClient.invalidateQueries({ queryKey: userKeys.me() });

    if (riotAccount) {
      refreshRiot(undefined, {
        onSuccess: () => toast.success('Dados atualizados!'),
        onError: (err: unknown) =>
          toast.error(
            err instanceof Error ? err.message : 'Erro ao sincronizar'
          )
      });
    }
  }

  return (
    <div className="bg-arena-surface rounded-2xl p-6 border border-arena-border flex items-center gap-5">
      <UserAvatar
        user={{ name: displayUser.name, image: displayUser.image ?? null }}
        size="lg"
      />

      <div className="flex-1 min-w-0">
        <p className="text-xl font-bold truncate">{displayUser.name}</p>
        <p className="text-sm text-muted-foreground truncate">
          {displayUser.email}
        </p>

        <div className="flex items-center gap-1.5 mt-1.5">
          <span className="text-xs font-mono text-muted-foreground truncate max-w-50">
            ID: {displayUser.id}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-5 w-5 shrink-0"
            onClick={handleCopy}
            title="Copiar ID"
          >
            {copied ? (
              <Check size={12} className="text-win" />
            ) : (
              <Copy size={12} />
            )}
          </Button>
        </div>
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={handleRefresh}
        disabled={refreshing}
      >
        {refreshing ? (
          <Loader2 size={13} className="animate-spin" />
        ) : (
          <RefreshCw size={13} />
        )}
      </Button>
    </div>
  );
}
