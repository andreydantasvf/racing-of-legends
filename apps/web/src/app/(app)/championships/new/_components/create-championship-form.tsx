'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NumberStepper } from '@/components/shared/number-stepper';
import { useCreateChampionship } from '@/queries/championship.queries';
import {
  createChampionshipSchema,
  type CreateChampionshipInput
} from '@/lib/validations/championship.schema';

function SectionDivider({ label }: { label: string }) {
  return (
    <div className="relative flex items-center gap-3 py-2">
      <div className="flex-1 h-px bg-arena-border" />
      <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium px-2">
        {label}
      </span>
      <div className="flex-1 h-px bg-arena-border" />
    </div>
  );
}

const scoringFields: Array<{
  name: keyof Pick<
    CreateChampionshipInput,
    | 'killPoints'
    | 'deathPoints'
    | 'assistPoints'
    | 'winPoints'
    | 'lossPoints'
    | 'csPerMinPoints'
  >;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
}> = [
  {
    name: 'killPoints',
    label: 'Abates',
    unit: 'pts/abate',
    min: -10,
    max: 10,
    step: 0.5
  },
  {
    name: 'deathPoints',
    label: 'Mortes',
    unit: 'pts/morte',
    min: -10,
    max: 10,
    step: 0.5
  },
  {
    name: 'assistPoints',
    label: 'Assistências',
    unit: 'pts/assist',
    min: -10,
    max: 10,
    step: 0.5
  },
  {
    name: 'winPoints',
    label: 'Vitória',
    unit: 'pts/vitória',
    min: 0,
    max: 20,
    step: 1
  },
  {
    name: 'lossPoints',
    label: 'Derrota',
    unit: 'pts/derrota',
    min: -10,
    max: 0,
    step: 0.5
  },
  {
    name: 'csPerMinPoints',
    label: 'CS por Minuto',
    unit: 'pts/cs/min',
    min: 0,
    max: 5,
    step: 0.1
  }
];

export function CreateChampionshipForm() {
  const router = useRouter();
  const [apiError, setApiError] = useState<string | null>(null);
  const { mutate: createChampionship, isPending } = useCreateChampionship();

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors }
  } = useForm<CreateChampionshipInput>({
    resolver: zodResolver(createChampionshipSchema),
    defaultValues: {
      gameMode: 'RANKED_SOLO_5x5',
      killPoints: 3,
      deathPoints: -1,
      assistPoints: 1,
      winPoints: 5,
      lossPoints: -2,
      csPerMinPoints: 0.5
    }
  });

  const [
    killPoints,
    deathPoints,
    assistPoints,
    winPoints,
    lossPoints,
    csPerMinPoints,
    startDate
  ] = watch([
    'killPoints',
    'deathPoints',
    'assistPoints',
    'winPoints',
    'lossPoints',
    'csPerMinPoints',
    'startDate'
  ]);

  const previewPoints = useMemo(
    () =>
      10 * (killPoints ?? 0) +
      2 * (deathPoints ?? 0) +
      8 * (assistPoints ?? 0) +
      (winPoints ?? 0) +
      (lossPoints ?? 0) +
      7 * (csPerMinPoints ?? 0),
    [
      killPoints,
      deathPoints,
      assistPoints,
      winPoints,
      lossPoints,
      csPerMinPoints
    ]
  );

  function onSubmit(data: CreateChampionshipInput) {
    setApiError(null);
    createChampionship(
      {
        ...data,
        startDate: `${data.startDate}T00:00:00.000Z`,
        endDate: `${data.endDate}T23:59:59.999Z`
      },
      {
        onSuccess: created => {
          toast.success('Campeonato criado com sucesso!');
          router.push(`/championships/${created.id}`);
        },
        onError: (err: unknown) => {
          const msg =
            err instanceof Error ? err.message : 'Erro ao criar campeonato';
          setApiError(msg);
        }
      }
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <SectionDivider label="Informações básicas" />

      {/* Name */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="name">Nome do campeonato *</Label>
          <span className="text-xs text-muted-foreground">
            {watch('name')?.length ?? 0}/100
          </span>
        </div>
        <Input
          id="name"
          {...register('name')}
          placeholder="Ex: Liga do Bruno"
          maxLength={100}
          className={errors.name ? 'border-destructive' : ''}
        />
        {errors.name && (
          <p className="text-xs text-destructive">{errors.name.message}</p>
        )}
      </div>

      {/* Game Mode */}
      <div className="flex flex-col gap-1.5">
        <Label>Modo de jogo</Label>
        <Controller
          name="gameMode"
          control={control}
          render={({ field }) => (
            <div className="flex gap-2">
              {(
                [
                  { value: 'RANKED_SOLO_5x5', label: 'Solo/Duo' },
                  { value: 'RANKED_FLEX_5x5', label: 'Flex' }
                ] as const
              ).map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => field.onChange(opt.value)}
                  className={`flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium transition-all ${
                    field.value === opt.value
                      ? 'bg-hextech-blue/15 border-hextech-blue/40 text-hextech-blue'
                      : 'bg-transparent border-arena-border text-muted-foreground hover:border-arena-border/80'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        />
      </div>

      {/* Dates */}
      <div className="flex flex-col gap-1.5">
        <Label>Período</Label>
        <div className="flex items-center gap-3">
          <div className="flex-1 flex flex-col gap-1">
            <input
              type="date"
              {...register('startDate')}
              className={`w-full rounded-lg border border-arena-border bg-arena-surface px-3 py-2 text-sm outline-none focus:border-hextech-blue/50 transition-colors ${
                errors.startDate ? 'border-destructive' : ''
              }`}
            />
            {errors.startDate && (
              <p className="text-xs text-destructive">
                {errors.startDate.message}
              </p>
            )}
          </div>
          <span className="text-muted-foreground text-sm shrink-0">—</span>
          <div className="flex-1 flex flex-col gap-1">
            <input
              type="date"
              {...register('endDate')}
              min={startDate}
              className={`w-full rounded-lg border border-arena-border bg-arena-surface px-3 py-2 text-sm outline-none focus:border-hextech-blue/50 transition-colors ${
                errors.endDate ? 'border-destructive' : ''
              }`}
            />
            {errors.endDate && (
              <p className="text-xs text-destructive">
                {errors.endDate.message}
              </p>
            )}
          </div>
        </div>
      </div>

      <SectionDivider label="Pontuação" />

      {/* Scoring weights */}
      <div className="flex flex-col gap-4">
        {scoringFields.map(field => (
          <div key={field.name} className="flex items-center gap-4">
            <span className="text-sm w-36 shrink-0">{field.label}</span>
            <Controller
              name={field.name}
              control={control}
              render={({ field: f }) => (
                <NumberStepper
                  value={f.value}
                  onChange={f.onChange}
                  min={field.min}
                  max={field.max}
                  step={field.step}
                />
              )}
            />
            <span className="text-xs text-muted-foreground">{field.unit}</span>
          </div>
        ))}
      </div>

      {/* Live preview */}
      <div className="rounded-xl border border-arena-border bg-arena-surface p-4">
        <p className="text-xs text-muted-foreground mb-1 font-medium uppercase tracking-wide">
          Pré-visualização
        </p>
        <p className="text-xs text-muted-foreground">
          Exemplo: 10K / 2M / 8A, vitória (+derrota), 7 cs/min
        </p>
        <p className="text-lg font-mono font-bold text-hextech-gold mt-1">
          = {previewPoints.toFixed(1)} pts
        </p>
      </div>

      {/* API error */}
      {apiError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {apiError}
        </div>
      )}

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending && <Loader2 size={16} className="animate-spin mr-2" />}
        Criar Campeonato
      </Button>
    </form>
  );
}
