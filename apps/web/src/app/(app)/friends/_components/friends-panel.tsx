'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  UserPlus,
  Users,
  Clock,
  Send,
  Loader2,
  MoreHorizontal
} from 'lucide-react';
import { useSession } from '@/hooks/use-session';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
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
import { UserAvatar } from '@/components/shared/user-avatar';
import { EmptyState } from '@/components/shared/empty-state';
import {
  useFriendships,
  usePendingFriendships,
  useSentFriendships,
  useCreateFriendship,
  useAcceptFriendship,
  useRejectFriendship,
  useDeleteFriendship
} from '@/queries/friendship.queries';
import {
  addFriendSchema,
  type AddFriendInput
} from '@/lib/validations/friendship.schema';
import type { Friendship } from '@/types/friendship.types';

function SkeletonRow() {
  return (
    <div className="flex items-center gap-3 py-3">
      <Skeleton className="w-10 h-10 rounded-full shrink-0" />
      <Skeleton className="h-4 w-40" />
    </div>
  );
}

function AddFriendForm() {
  const [apiError, setApiError] = useState<string | null>(null);
  const { mutate: create, isPending } = useCreateFriendship();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<AddFriendInput>({
    resolver: zodResolver(addFriendSchema)
  });

  function onSubmit(data: AddFriendInput) {
    setApiError(null);
    create(data, {
      onSuccess: () => {
        toast.success('Solicitação enviada!');
        reset();
      },
      onError: (err: unknown) => {
        const msg =
          err instanceof Error ? err.message : 'Erro ao enviar solicitação';
        setApiError(msg);
      }
    });
  }

  return (
    <div className="bg-arena-surface rounded-2xl p-5 border border-arena-border">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">
        Adicionar amigo
      </p>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
        <div className="flex gap-2">
          <div className="flex-1 flex flex-col gap-1">
            <Input
              {...register('addresseeId')}
              placeholder="Cole o ID do usuário (UUID)"
              className={errors.addresseeId ? 'border-destructive' : ''}
            />
            {errors.addresseeId && (
              <p className="text-xs text-destructive">
                {errors.addresseeId.message}
              </p>
            )}
          </div>
          <Button type="submit" disabled={isPending} className="gap-2 shrink-0">
            {isPending ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <UserPlus size={14} />
            )}
            Enviar
          </Button>
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="text-xs text-muted-foreground">
            Cole o ID do usuário (UUID) para enviar uma solicitação.
          </p>
          <p className="text-xs text-muted-foreground">
            Para ver seu ID, acesse{' '}
            <a
              href="/profile"
              className="underline hover:text-foreground transition-colors"
            >
              Perfil
            </a>
            .
          </p>
        </div>
        {apiError && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            {apiError}
          </div>
        )}
      </form>
    </div>
  );
}

function FriendsTab() {
  const { data: session } = useSession();
  const { data, isLoading } = useFriendships();
  const { mutate: deleteFriendship } = useDeleteFriendship();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const friends = data?.data ?? [];
  const currentUserId = session?.user.id;

  function handleDelete(id: string) {
    deleteFriendship(id, {
      onSuccess: () => toast.success('Amigo removido'),
      onError: (err: unknown) =>
        toast.error(err instanceof Error ? err.message : 'Erro ao remover')
    });
    setDeleteId(null);
  }

  if (isLoading) {
    return (
      <div className="flex flex-col divide-y divide-arena-border">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonRow key={i} />
        ))}
      </div>
    );
  }

  if (friends.length === 0) {
    return (
      <EmptyState
        icon={<Users size={24} />}
        title="Você ainda não tem amigos aqui"
        description="Envie uma solicitação de amizade usando o formulário acima."
      />
    );
  }

  return (
    <>
      <div className="flex flex-col">
        {friends.map((friendship, idx) => {
          const friend =
            friendship.requester.id === currentUserId
              ? friendship.addressee
              : friendship.requester;
          return (
            <div key={friendship.id}>
              {idx > 0 && <Separator />}
              <div className="flex items-center gap-3 py-3">
                <UserAvatar user={friend} size="md" />
                <span className="flex-1 text-sm font-medium truncate">
                  {friend.name}
                </span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 shrink-0"
                    >
                      <MoreHorizontal size={16} />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={() => setDeleteId(friendship.id)}
                    >
                      Remover amigo
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          );
        })}
      </div>

      <AlertDialog
        open={!!deleteId}
        onOpenChange={open => !open && setDeleteId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover amigo?</AlertDialogTitle>
            <AlertDialogDescription>
              Você desfará essa amizade. Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && handleDelete(deleteId)}
              className="bg-destructive hover:bg-destructive/90"
            >
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function PendingTab() {
  const { data, isLoading } = usePendingFriendships();
  const { mutate: accept } = useAcceptFriendship();
  const { mutate: reject } = useRejectFriendship();
  const [loadingMap, setLoadingMap] = useState<
    Record<string, 'accept' | 'reject'>
  >({});
  const pending = data?.data ?? [];

  function handleAccept(friendship: Friendship) {
    setLoadingMap(prev => ({ ...prev, [friendship.id]: 'accept' }));
    accept(friendship.id, {
      onSuccess: () => {
        toast.success('Solicitação aceita!');
        setLoadingMap(prev => {
          const n = { ...prev };
          delete n[friendship.id];
          return n;
        });
      },
      onError: (err: unknown) => {
        toast.error(err instanceof Error ? err.message : 'Erro ao aceitar');
        setLoadingMap(prev => {
          const n = { ...prev };
          delete n[friendship.id];
          return n;
        });
      }
    });
  }

  function handleReject(friendship: Friendship) {
    setLoadingMap(prev => ({ ...prev, [friendship.id]: 'reject' }));
    reject(friendship.id, {
      onSuccess: () => {
        toast.success('Solicitação recusada');
        setLoadingMap(prev => {
          const n = { ...prev };
          delete n[friendship.id];
          return n;
        });
      },
      onError: (err: unknown) => {
        toast.error(err instanceof Error ? err.message : 'Erro ao recusar');
        setLoadingMap(prev => {
          const n = { ...prev };
          delete n[friendship.id];
          return n;
        });
      }
    });
  }

  if (isLoading) {
    return (
      <div className="flex flex-col divide-y divide-arena-border">
        {Array.from({ length: 3 }).map((_, i) => (
          <SkeletonRow key={i} />
        ))}
      </div>
    );
  }

  if (pending.length === 0) {
    return (
      <EmptyState
        icon={<Clock size={24} />}
        title="Nenhuma solicitação pendente"
        description="Quando alguém te adicionar como amigo, aparecerá aqui."
      />
    );
  }

  return (
    <div className="flex flex-col">
      {pending.map((friendship, idx) => {
        const isLoading = !!loadingMap[friendship.id];
        return (
          <div key={friendship.id}>
            {idx > 0 && <Separator />}
            <div className="flex items-center gap-3 py-3">
              <UserAvatar user={friendship.requester} size="md" />
              <span className="flex-1 text-sm font-medium truncate">
                {friendship.requester.name}
              </span>
              <div className="flex gap-2 shrink-0">
                <Button
                  size="sm"
                  disabled={isLoading}
                  onClick={() => handleAccept(friendship)}
                  className="gap-1.5"
                >
                  {loadingMap[friendship.id] === 'accept' ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : null}
                  Aceitar
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={isLoading}
                  onClick={() => handleReject(friendship)}
                  className="gap-1.5"
                >
                  {loadingMap[friendship.id] === 'reject' ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : null}
                  Recusar
                </Button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function SentTab() {
  const { data, isLoading } = useSentFriendships();
  const { mutate: deleteFriendship } = useDeleteFriendship();
  const [cancelingId, setCancelingId] = useState<string | null>(null);
  const sent = data?.data ?? [];

  function handleCancel(id: string) {
    setCancelingId(id);
    deleteFriendship(id, {
      onSuccess: () => {
        toast.success('Solicitação cancelada');
        setCancelingId(null);
      },
      onError: (err: unknown) => {
        toast.error(err instanceof Error ? err.message : 'Erro ao cancelar');
        setCancelingId(null);
      }
    });
  }

  if (isLoading) {
    return (
      <div className="flex flex-col divide-y divide-arena-border">
        {Array.from({ length: 3 }).map((_, i) => (
          <SkeletonRow key={i} />
        ))}
      </div>
    );
  }

  if (sent.length === 0) {
    return (
      <EmptyState
        icon={<Send size={24} />}
        title="Nenhuma solicitação enviada"
        description="Envie uma solicitação de amizade para começar."
      />
    );
  }

  return (
    <div className="flex flex-col">
      {sent.map((friendship, idx) => (
        <div key={friendship.id}>
          {idx > 0 && <Separator />}
          <div className="flex items-center gap-3 py-3">
            <UserAvatar user={friendship.addressee} size="md" />
            <span className="flex-1 text-sm font-medium truncate">
              {friendship.addressee.name}
            </span>
            <Button
              size="sm"
              variant="ghost"
              disabled={cancelingId === friendship.id}
              onClick={() => handleCancel(friendship.id)}
              className="text-muted-foreground hover:text-destructive shrink-0"
            >
              {cancelingId === friendship.id ? (
                <Loader2 size={12} className="animate-spin" />
              ) : (
                'Cancelar'
              )}
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function FriendsPanel() {
  const { data: friendsData } = useFriendships();
  const { data: pendingData } = usePendingFriendships();
  const { data: sentData } = useSentFriendships();

  const friendsCount = friendsData?.total ?? 0;
  const pendingCount = pendingData?.total ?? 0;
  const sentCount = sentData?.total ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <AddFriendForm />

      <div className="bg-arena-surface rounded-2xl border border-arena-border overflow-hidden">
        <Tabs defaultValue="friends">
          <TabsList className="w-full rounded-none border-b border-arena-border bg-transparent h-auto p-0">
            <TabsTrigger
              value="friends"
              className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-hextech-blue data-[state=active]:bg-transparent py-3 text-sm"
            >
              Amigos
              {friendsCount > 0 && (
                <span className="ml-1.5 text-xs text-muted-foreground">
                  ({friendsCount})
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="pending"
              className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-hextech-blue data-[state=active]:bg-transparent py-3 text-sm"
            >
              Solicitações
              {pendingCount > 0 && (
                <span className="ml-1.5 text-xs font-bold text-hextech-gold">
                  ({pendingCount})
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="sent"
              className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-hextech-blue data-[state=active]:bg-transparent py-3 text-sm"
            >
              Enviados
              {sentCount > 0 && (
                <span className="ml-1.5 text-xs text-muted-foreground">
                  ({sentCount})
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="friends" className="p-5 mt-0">
            <FriendsTab />
          </TabsContent>
          <TabsContent value="pending" className="p-5 mt-0">
            <PendingTab />
          </TabsContent>
          <TabsContent value="sent" className="p-5 mt-0">
            <SentTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
