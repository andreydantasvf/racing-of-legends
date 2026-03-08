'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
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
import { useDeleteCurrentUser } from '@/queries/user.queries';
import { authClient } from '@/lib/auth-client';

export function ProfileDangerZone() {
  const router = useRouter();
  const { mutate: deleteAccount, isPending } = useDeleteCurrentUser();

  function handleDelete() {
    deleteAccount(undefined, {
      onSuccess: async () => {
        toast.success('Conta excluída');
        await authClient.signOut();
        router.push('/login');
      },
      onError: (err: unknown) =>
        toast.error(
          err instanceof Error ? err.message : 'Erro ao excluir conta'
        )
    });
  }

  return (
    <div className="rounded-2xl border border-loss/30 bg-loss/5 p-6">
      <p className="font-bold text-destructive">Excluir conta</p>
      <p className="text-sm text-muted-foreground mt-1">
        Remove permanentemente sua conta e todos os dados associados. Esta ação
        não pode ser desfeita.
      </p>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            variant="destructive"
            size="sm"
            disabled={isPending}
            className="mt-4"
          >
            {isPending && <Loader2 size={13} className="animate-spin mr-1.5" />}
            Excluir minha conta
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir conta permanentemente?</AlertDialogTitle>
            <AlertDialogDescription>
              Todos os seus dados serão removidos, incluindo campeonatos
              criados, histórico de partidas e amizades. Esta ação é
              irreversível.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive hover:bg-destructive/90"
            >
              Excluir permanentemente
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
