'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Shield, ShieldCheck, RefreshCw, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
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
import {
  useRiotAccount,
  useVerifyRiotAccount,
  useRefreshRiotAccount,
  useUnlinkRiotAccount,
  useUpdateRiotAccount
} from '@/queries/riot-account.queries';
import {
  updateRiotAccountSchema,
  type UpdateRiotAccountInput
} from '@/lib/validations/profile.schema';

const REGION_LABELS: Record<string, string> = {
  br1: 'BR',
  na1: 'NA',
  euw1: 'EUW',
  eune1: 'EUNE',
  kr: 'KR',
  jp1: 'JP',
  tr1: 'TR',
  ru: 'RU',
  la1: 'LA1',
  la2: 'LA2',
  oc1: 'OC'
};

function UpdateRiotAccountForm({
  currentGameName,
  currentTagLine
}: {
  currentGameName: string;
  currentTagLine: string;
}) {
  const [apiError, setApiError] = useState<string | null>(null);
  const { mutate: update, isPending } = useUpdateRiotAccount();

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<UpdateRiotAccountInput>({
    resolver: zodResolver(updateRiotAccountSchema),
    defaultValues: { gameName: currentGameName, tagLine: currentTagLine }
  });

  function onSubmit(data: UpdateRiotAccountInput) {
    setApiError(null);
    update(data, {
      onSuccess: () => toast.success('Conta Riot atualizada!'),
      onError: (err: unknown) => {
        const msg = err instanceof Error ? err.message : 'Erro ao atualizar';
        setApiError(msg);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
      <p className="text-xs text-muted-foreground font-medium">
        Atualizar invocador
      </p>
      <div className="flex items-start gap-2">
        <div className="flex flex-col gap-1 flex-1">
          <Label htmlFor="gameName" className="text-xs text-muted-foreground">
            Nome
          </Label>
          <Input
            id="gameName"
            {...register('gameName')}
            placeholder="GameName"
            className={`h-8 text-sm ${errors.gameName ? 'border-destructive' : ''}`}
          />
          {errors.gameName && (
            <p className="text-xs text-destructive">
              {errors.gameName.message}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-1 w-28">
          <Label htmlFor="tagLine" className="text-xs text-muted-foreground">
            Tag
          </Label>
          <Input
            id="tagLine"
            {...register('tagLine')}
            placeholder="BR1"
            className={`h-8 text-sm font-mono ${errors.tagLine ? 'border-destructive' : ''}`}
          />
          {errors.tagLine && (
            <p className="text-xs text-destructive">{errors.tagLine.message}</p>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs text-transparent select-none">btn</span>
          <Button type="submit" size="sm" disabled={isPending} className="h-8">
            {isPending ? (
              <Loader2 size={12} className="animate-spin" />
            ) : (
              'Atualizar'
            )}
          </Button>
        </div>
      </div>
      {apiError && <p className="text-xs text-destructive">{apiError}</p>}
    </form>
  );
}

export function RiotAccountSection() {
  const { data: account, isLoading } = useRiotAccount();
  const { mutate: verify, isPending: verifying } = useVerifyRiotAccount();
  const { mutate: refresh, isPending: refreshing } = useRefreshRiotAccount();
  const { mutate: unlink, isPending: unlinking } = useUnlinkRiotAccount();

  if (isLoading) {
    return (
      <div className="bg-arena-surface rounded-2xl p-6 border border-arena-border">
        <Skeleton className="h-4 w-24 mb-5" />
        <div className="flex items-center gap-3">
          <Skeleton className="w-14 h-14 rounded-full" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-28" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-arena-surface rounded-2xl p-6 border border-arena-border">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-5">
        Conta Riot
      </p>

      {!account && (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{
              background: 'oklch(0.22 0.03 260)',
              color: 'var(--hextech-blue)'
            }}
          >
            <Shield size={24} />
          </div>
          <div>
            <p className="font-medium text-sm">Sem conta Riot vinculada</p>
            <p className="text-xs text-muted-foreground mt-1">
              Vincule sua conta para participar de campeonatos.
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              O formulário de vinculação aparecerá automaticamente.
            </p>
          </div>
        </div>
      )}

      {account && (
        <div className="flex flex-col gap-4">
          {/* Account info */}
          <div className="flex items-center gap-3">
            {account.profileIconId ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`https://ddragon.leagueoflegends.com/cdn/15.1.1/img/profileicon/${account.profileIconId}.png`}
                alt="Ícone de perfil"
                className="w-14 h-14 rounded-full object-cover shrink-0"
              />
            ) : (
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center shrink-0"
                style={{
                  background: 'oklch(0.22 0.03 260)',
                  color: 'var(--hextech-blue)'
                }}
              >
                <Shield size={22} />
              </div>
            )}

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-bold text-sm">
                  {account.gameName}
                  <span className="text-muted-foreground font-normal">
                    #{account.tagLine}
                  </span>
                </p>
                {account.verified ? (
                  <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs border bg-win/15 text-win border-win/30">
                    <ShieldCheck size={10} />
                    Verificada
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs border bg-hextech-gold/15 text-hextech-gold border-hextech-gold/30">
                    Não verificada
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {REGION_LABELS[account.region] ?? account.region}
                {account.summonerLevel != null &&
                  ` · Nível ${account.summonerLevel}`}
              </p>
            </div>
          </div>

          {/* Unverified banner */}
          {!account.verified && account.verificationIconId && (
            <div
              className="rounded-xl p-4 flex flex-col gap-3"
              style={{
                background: 'oklch(0.65 0.2 250 / 0.08)',
                border: '1px solid oklch(0.65 0.2 250 / 0.2)'
              }}
            >
              <div className="flex items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`https://ddragon.leagueoflegends.com/cdn/15.1.1/img/profileicon/${account.verificationIconId}.png`}
                  alt={`Ícone #${account.verificationIconId}`}
                  className="w-10 h-10 rounded-lg object-cover shrink-0"
                />
                <div>
                  <p
                    className="text-sm font-medium"
                    style={{ color: 'var(--hextech-blue)' }}
                  >
                    Altere seu ícone para #{account.verificationIconId}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    e clique em Verificar para confirmar sua conta
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                onClick={() =>
                  verify(undefined, {
                    onSuccess: () => toast.success('Conta verificada!'),
                    onError: (err: unknown) =>
                      toast.error(
                        err instanceof Error
                          ? err.message
                          : 'Ícone incorreto. Verifique e tente novamente.'
                      )
                  })
                }
                disabled={verifying}
                className="self-start gap-2"
              >
                {verifying ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <ShieldCheck size={13} />
                )}
                Verificar agora
              </Button>
            </div>
          )}

          <Separator />

          {/* Update form */}
          <UpdateRiotAccountForm
            currentGameName={account.gameName}
            currentTagLine={account.tagLine}
          />

          <Separator />

          {/* Actions */}
          <div className="flex flex-col gap-3">
            <Button
              variant="outline"
              size="sm"
              disabled={refreshing}
              onClick={() =>
                refresh(undefined, {
                  onSuccess: () => toast.success('Dados atualizados!'),
                  onError: (err: unknown) =>
                    toast.error(
                      err instanceof Error ? err.message : 'Erro ao sincronizar'
                    )
                })
              }
              className="self-start gap-2"
            >
              {refreshing ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <RefreshCw size={13} />
              )}
              Sincronizar dados
            </Button>
            <p className="text-xs text-muted-foreground -mt-1">
              Atualiza nível e ícone do servidor Riot
            </p>
            {/* 
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={unlinking}
                  className="self-start text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  {unlinking ? (
                    <Loader2 size={13} className="animate-spin mr-1.5" />
                  ) : null}
                  Desvincular conta
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Desvincular conta Riot?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Você será removido de campeonatos ativos onde estava
                    participando. Esta ação não pode ser desfeita.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() =>
                      unlink(undefined, {
                        onSuccess: () => toast.success('Conta desvinculada'),
                        onError: (err: unknown) =>
                          toast.error(
                            err instanceof Error
                              ? err.message
                              : 'Erro ao desvincular'
                          )
                      })
                    }
                    className="bg-destructive hover:bg-destructive/90"
                  >
                    Desvincular
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog> */}
          </div>
        </div>
      )}
    </div>
  );
}
