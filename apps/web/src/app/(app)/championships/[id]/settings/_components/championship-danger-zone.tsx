'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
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
import { useDeleteChampionship } from '@/queries/championship.queries';

interface ChampionshipDangerZoneProps {
  championshipId: string;
  disabled: boolean;
}

export function ChampionshipDangerZone({
  championshipId,
  disabled
}: ChampionshipDangerZoneProps) {
  const router = useRouter();
  const { mutate: deleteChampionship, isPending } =
    useDeleteChampionship();

  function handleDelete() {
    deleteChampionship(championshipId, {
      onSuccess: () => {
        toast.success('Campeonato excluído');
        router.push('/championships');
      },
      onError: (err: unknown) =>
        toast.error(
          err instanceof Error ? err.message : 'Erro ao excluir campeonato'
        )
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <h3 className="font-bold text-destructive">Excluir campeonato</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Esta ação não pode ser desfeita. Disponível apenas enquanto o
          campeonato estiver em rascunho.
        </p>
      </div>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            variant="destructive"
            disabled={disabled || isPending}
            className="gap-2 w-fit"
          >
            <Trash2 size={14} />
            Excluir campeonato
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir campeonato?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação é permanente e não pode ser desfeita. Todos os dados do
              campeonato serão removidos.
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
