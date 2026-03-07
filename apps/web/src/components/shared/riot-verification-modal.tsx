'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  useRiotAccount,
  useLinkRiotAccount,
  useVerifyRiotAccount
} from '@/queries/riot-account.queries';
import { ApiError } from '@/lib/api';
import type { RiotRegion } from '@/types/riot-account.types';
import {
  Shield,
  ShieldCheck,
  Swords,
  AlertCircle,
  Loader2
} from 'lucide-react';

const REGIONS: { value: RiotRegion; label: string }[] = [
  { value: 'br1', label: 'Brasil (BR1)' },
  { value: 'na1', label: 'América do Norte (NA1)' },
  { value: 'euw1', label: 'Europa Ocidental (EUW1)' },
  { value: 'eune1', label: 'Europa Norte/Leste (EUNE1)' },
  { value: 'kr', label: 'Coreia (KR)' },
  { value: 'jp1', label: 'Japão (JP1)' },
  { value: 'la1', label: 'América Latina Norte (LA1)' },
  { value: 'la2', label: 'América Latina Sul (LA2)' },
  { value: 'tr1', label: 'Turquia (TR1)' },
  { value: 'ru', label: 'Rússia (RU)' },
  { value: 'oc1', label: 'Oceania (OC1)' }
];

type Step = 'link' | 'verify';

/* ───────── Step 1: Link Account ───────── */
function LinkStep({ onSuccess }: { onSuccess: (iconId: number) => void }) {
  const [gameName, setGameName] = useState('');
  const [tagLine, setTagLine] = useState('');
  const [region, setRegion] = useState<RiotRegion>('br1');
  const [error, setError] = useState('');
  const { mutate, isPending } = useLinkRiotAccount();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!gameName.trim() || !tagLine.trim()) {
      setError('Preencha o nome e a tag da sua conta.');
      return;
    }

    mutate(
      { gameName: gameName.trim(), tagLine: tagLine.trim(), region },
      {
        onSuccess: data => onSuccess(data.verificationIconId!),
        onError: err => {
          if (err instanceof ApiError) {
            if (err.status === 404)
              setError('Conta Riot não encontrada. Verifique o nome e a tag.');
            else if (err.status === 409)
              setError('Esta conta já está vinculada a outro usuário.');
            else setError(err.message);
          } else {
            setError('Erro inesperado. Tente novamente.');
          }
        }
      }
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {/* Decorative hextech line */}
      <div
        className="h-px w-full rounded-full"
        style={{
          background:
            'linear-gradient(90deg, transparent, oklch(0.65 0.2 250 / 0.6), transparent)'
        }}
      />

      <div className="flex flex-col gap-1.5">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-widest">
          Nome de Invocador
        </Label>
        <div className="flex gap-2">
          <Input
            placeholder="Faker"
            value={gameName}
            onChange={e => setGameName(e.target.value)}
            className="flex-1 bg-transparent border-arena-border focus-visible:ring-primary/50 focus-visible:border-primary/60 text-sm"
            style={{ background: 'oklch(0.13 0.02 260)' }}
            autoFocus
          />
          <div
            className="flex items-center px-2.5 rounded-md border text-muted-foreground text-sm font-mono select-none"
            style={{
              background: 'oklch(0.13 0.02 260)',
              borderColor: 'var(--arena-border)'
            }}
          >
            #
          </div>
          <Input
            placeholder="BR1"
            value={tagLine}
            onChange={e => setTagLine(e.target.value)}
            className="w-24 bg-transparent border-arena-border focus-visible:ring-primary/50 focus-visible:border-primary/60 text-sm font-mono"
            style={{ background: 'oklch(0.13 0.02 260)' }}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-widest">
          Servidor
        </Label>
        <Select value={region} onValueChange={v => setRegion(v as RiotRegion)}>
          <SelectTrigger
            className="w-full text-sm"
            style={{
              background: 'oklch(0.13 0.02 260)',
              borderColor: 'var(--arena-border)'
            }}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent style={{ background: 'var(--arena-surface)' }}>
            {REGIONS.map(r => (
              <SelectItem
                key={r.value}
                value={r.value}
                className="text-sm cursor-pointer"
              >
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {error && (
        <div
          className="flex items-start gap-2.5 rounded-xl px-3.5 py-3 text-sm"
          style={{
            background: 'oklch(0.6 0.22 25 / 0.1)',
            border: '1px solid oklch(0.6 0.22 25 / 0.3)',
            color: 'oklch(0.7 0.18 25)'
          }}
        >
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <Button
        type="submit"
        disabled={isPending}
        className="w-full gap-2 font-semibold"
        style={{
          background: isPending
            ? 'oklch(0.65 0.2 250 / 0.5)'
            : 'var(--hextech-blue)',
          boxShadow: isPending ? 'none' : '0 0 20px oklch(0.65 0.2 250 / 0.3)'
        }}
      >
        {isPending ? (
          <>
            <Loader2 size={15} className="animate-spin" />
            Vinculando...
          </>
        ) : (
          <>
            <Swords size={15} />
            Vincular conta
          </>
        )}
      </Button>
    </form>
  );
}

/* ───────── Step 2: Verify Account ───────── */
function VerifyStep({
  iconId,
  onSuccess
}: {
  iconId: number;
  onSuccess: () => void;
}) {
  const [error, setError] = useState('');
  const { mutate, isPending } = useVerifyRiotAccount();

  function handleVerify() {
    setError('');
    mutate(undefined, {
      onSuccess: () => onSuccess(),
      onError: err => {
        if (err instanceof ApiError) {
          if (err.status === 400) {
            setError(
              `Ícone incorreto. Certifique-se de ter selecionado o ícone #${iconId} no cliente do LoL.`
            );
          } else {
            setError(err.message);
          }
        } else {
          setError('Erro inesperado. Tente novamente.');
        }
      }
    });
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Decorative hextech line */}
      <div
        className="h-px w-full rounded-full"
        style={{
          background:
            'linear-gradient(90deg, transparent, oklch(0.78 0.16 85 / 0.6), transparent)'
        }}
      />

      {/* Icon display */}
      <div className="flex flex-col items-center gap-3 py-2">
        <div
          className="relative flex items-center justify-center w-24 h-24 rounded-2xl"
          style={{
            background:
              'linear-gradient(135deg, oklch(0.13 0.02 260), oklch(0.18 0.03 260))',
            border: '2px solid oklch(0.78 0.16 85 / 0.4)',
            boxShadow:
              '0 0 30px oklch(0.78 0.16 85 / 0.15), inset 0 0 20px oklch(0.78 0.16 85 / 0.05)'
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://ddragon.leagueoflegends.com/cdn/15.1.1/img/profileicon/${iconId}.png`}
            alt={`Ícone #${iconId}`}
            className="w-16 h-16 rounded-xl object-cover"
            onError={e => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>

        <div className="text-center">
          <p
            className="text-2xl font-bold font-mono tracking-tight"
            style={{ color: 'var(--hextech-gold)' }}
          >
            #{iconId}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            ID do ícone de verificação
          </p>
        </div>
      </div>

      {/* Steps */}
      <div
        className="rounded-xl p-4 flex flex-col gap-3"
        style={{ background: 'oklch(0.13 0.02 260)' }}
      >
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-1">
          Como verificar
        </p>
        {[
          'Abra o cliente do League of Legends',
          'Acesse seu Perfil',
          `Clique em "Editar ícone" e selecione o ícone #${iconId}`,
          'Salve e volte aqui para confirmar'
        ].map((step, i) => (
          <div key={i} className="flex items-start gap-3 text-sm">
            <span
              className="flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold shrink-0 mt-0.5"
              style={{
                background: 'oklch(0.65 0.2 250 / 0.15)',
                color: 'var(--hextech-blue)',
                border: '1px solid oklch(0.65 0.2 250 / 0.3)'
              }}
            >
              {i + 1}
            </span>
            <span className="text-muted-foreground leading-relaxed">
              {step}
            </span>
          </div>
        ))}
      </div>

      {error && (
        <div
          className="flex items-start gap-2.5 rounded-xl px-3.5 py-3 text-sm"
          style={{
            background: 'oklch(0.6 0.22 25 / 0.1)',
            border: '1px solid oklch(0.6 0.22 25 / 0.3)',
            color: 'oklch(0.7 0.18 25)'
          }}
        >
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <Button
        onClick={handleVerify}
        disabled={isPending}
        className="w-full gap-2 font-semibold"
        style={{
          background: isPending
            ? 'oklch(0.65 0.2 250 / 0.5)'
            : 'var(--hextech-blue)',
          boxShadow: isPending ? 'none' : '0 0 20px oklch(0.65 0.2 250 / 0.3)'
        }}
      >
        {isPending ? (
          <>
            <Loader2 size={15} className="animate-spin" />
            Verificando...
          </>
        ) : (
          <>
            <ShieldCheck size={15} />
            Já troquei o ícone
          </>
        )}
      </Button>
    </div>
  );
}

/* ───────── Success Banner ───────── */
function SuccessBanner({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, 2500);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className="flex flex-col items-center gap-4 py-4 text-center">
      <div
        className="flex items-center justify-center w-16 h-16 rounded-2xl"
        style={{
          background: 'oklch(0.7 0.18 155 / 0.15)',
          border: '2px solid oklch(0.7 0.18 155 / 0.4)',
          boxShadow: '0 0 30px oklch(0.7 0.18 155 / 0.2)'
        }}
      >
        <ShieldCheck size={28} style={{ color: 'var(--win)' }} />
      </div>
      <div>
        <p className="font-bold text-lg" style={{ color: 'var(--win)' }}>
          Conta verificada!
        </p>
        <p className="text-sm text-muted-foreground mt-1">
          Agora você pode criar e participar de campeonatos.
        </p>
      </div>
    </div>
  );
}

/* ───────── Main Modal ───────── */
export function RiotVerificationModal() {
  const { data: account, isLoading } = useRiotAccount();
  const [step, setStep] = useState<Step>('link');
  const [iconId, setIconId] = useState<number | null>(null);
  const [verified, setVerified] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (isLoading) return;

    if (account === null) {
      // No account — need to link
      setStep('link');
      setOpen(true);
    } else if (account && !account.verified) {
      // Account linked but not verified
      setIconId(account.verificationIconId);
      setStep('verify');
      setOpen(true);
    }
    // verified → modal stays closed
  }, [account, isLoading]);

  function handleLinkSuccess(id: number) {
    setIconId(id);
    setStep('verify');
  }

  function handleVerifySuccess() {
    setVerified(true);
  }

  function handleClose() {
    setOpen(false);
  }

  if (isLoading) return null;

  const isVerified = account?.verified;
  if (isVerified) return null;

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent
        className="sm:max-w-md p-0 gap-0 overflow-hidden border-0"
        style={{
          background: 'var(--arena-surface)',
          boxShadow:
            '0 0 0 1px oklch(0.65 0.2 250 / 0.25), 0 25px 50px oklch(0.08 0.02 260 / 0.8)'
        }}
        onInteractOutside={e => e.preventDefault()}
        onEscapeKeyDown={e => e.preventDefault()}
        showCloseButton={false}
      >
        {/* Top gradient bar */}
        <div
          className="h-1 w-full"
          style={{
            background:
              'linear-gradient(90deg, var(--hextech-blue-dark), var(--hextech-blue), var(--hextech-gold), var(--hextech-blue))'
          }}
        />

        <div className="p-6 flex flex-col gap-5">
          <DialogHeader className="gap-3">
            {/* Icon */}
            <div
              className="flex items-center justify-center w-12 h-12 rounded-xl"
              style={{
                background: 'oklch(0.65 0.2 250 / 0.1)',
                border: '1px solid oklch(0.65 0.2 250 / 0.25)'
              }}
            >
              <Shield size={22} style={{ color: 'var(--hextech-blue)' }} />
            </div>

            <div>
              <DialogTitle className="text-lg font-bold leading-tight">
                {step === 'link'
                  ? 'Vincule sua conta Riot'
                  : 'Verifique sua conta Riot'}
              </DialogTitle>
              <DialogDescription className="text-sm mt-1 leading-relaxed">
                {step === 'link'
                  ? 'Para participar de campeonatos, você precisa vincular e verificar sua conta do League of Legends.'
                  : 'Troque seu ícone de perfil no LoL para confirmar que você é o dono desta conta.'}
              </DialogDescription>
            </div>

            {/* Step indicator */}
            <div className="flex items-center gap-2">
              {(['link', 'verify'] as Step[]).map((s, i) => (
                <div key={s} className="flex items-center gap-2">
                  <div
                    className="flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold transition-all duration-300"
                    style={
                      s === step
                        ? {
                            background: 'var(--hextech-blue)',
                            color: 'oklch(0.98 0 0)'
                          }
                        : verified &&
                            i < (['link', 'verify'] as Step[]).indexOf(step)
                          ? {
                              background: 'var(--win)',
                              color: 'oklch(0.98 0 0)'
                            }
                          : {
                              background: 'var(--arena-border)',
                              color: 'var(--muted-foreground)'
                            }
                    }
                  >
                    {i + 1}
                  </div>
                  {i < 1 && (
                    <div
                      className="h-px flex-1 w-8"
                      style={{
                        background:
                          step === 'verify'
                            ? 'var(--hextech-blue)'
                            : 'var(--arena-border)'
                      }}
                    />
                  )}
                </div>
              ))}
              <span className="ml-1 text-xs text-muted-foreground">
                {step === 'link' ? 'Passo 1 de 2' : 'Passo 2 de 2'}
              </span>
            </div>
          </DialogHeader>

          {/* Content */}
          {verified ? (
            <SuccessBanner onClose={handleClose} />
          ) : step === 'link' ? (
            <LinkStep onSuccess={handleLinkSuccess} />
          ) : (
            <VerifyStep iconId={iconId!} onSuccess={handleVerifySuccess} />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
