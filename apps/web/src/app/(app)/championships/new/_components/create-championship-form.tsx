'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2, Star, SlidersHorizontal } from 'lucide-react';
import { DatePicker } from '@/components/shared/date-picker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NumberStepper } from '@/components/shared/number-stepper';
import { useCreateChampionship } from '@/queries/championship.queries';
import {
  createChampionshipSchema,
  type CreateChampionshipInput
} from '@/lib/validations/championship.schema';

const RECOMMENDED_SCORING = {
  killPoints: 2,
  deathPoints: -1,
  assistPoints: 1.5,
  winPoints: 5,
  lossPoints: -5,
  csPerMinPoints: 0.1
} as const;

type ScoringMode = 'recommended' | 'custom';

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
  name: keyof typeof RECOMMENDED_SCORING;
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
    label: 'CS/min',
    unit: 'pts/cs/min',
    min: 0,
    max: 5,
    step: 0.1
  }
];

export function CreateChampionshipForm() {
  const router = useRouter();
  const [apiError, setApiError] = useState<string | null>(null);
  const [scoringMode, setScoringMode] = useState<ScoringMode>('recommended');
  const { mutate: createChampionship, isPending } = useCreateChampionship();

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors }
  } = useForm<CreateChampionshipInput>({
    resolver: zodResolver(createChampionshipSchema),
    defaultValues: {
      gameMode: 'RANKED_SOLO_5x5',
      ...RECOMMENDED_SCORING
    }
  });

  const [
    killPoints,
    deathPoints,
    assistPoints,
    winPoints,
    lossPoints,
    csPerMinPoints
  ] = watch([
    'killPoints',
    'deathPoints',
    'assistPoints',
    'winPoints',
    'lossPoints',
    'csPerMinPoints'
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

  function handleScoringModeChange(mode: ScoringMode) {
    setScoringMode(mode);
    if (mode === 'recommended') {
      for (const [key, val] of Object.entries(RECOMMENDED_SCORING)) {
        setValue(key as keyof typeof RECOMMENDED_SCORING, val);
      }
    }
  }

  function onSubmit(data: CreateChampionshipInput) {
    setApiError(null);
    const [y, m, d] = data.endDate.split('-').map(Number);
    const endOfDay = new Date(y!, m! - 1, d, 23, 59, 59, 999).toISOString();
    createChampionship(
      {
        ...data,
        endDate: endOfDay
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

      {/* End Date */}
      <div className="flex flex-col gap-1.5">
        <Label>Data de encerramento</Label>
        <Controller
          name="endDate"
          control={control}
          render={({ field }) => (
            <DatePicker
              value={field.value}
              onChange={field.onChange}
              disablePast
              placeholder="Selecionar data de encerramento"
              className={errors.endDate ? 'border-destructive' : ''}
            />
          )}
        />
        {errors.endDate && (
          <p className="text-xs text-destructive">{errors.endDate.message}</p>
        )}
        <p className="text-xs text-muted-foreground">
          A data de início é registrada automaticamente quando o campeonato for
          ativado.
        </p>
      </div>

      <SectionDivider label="Pontuação" />

      {/* Scoring mode toggle */}
      <div
        className="flex gap-1 rounded-xl p-1"
        style={{
          background: 'oklch(0.12 0.02 260 / 0.6)',
          border: '1px solid oklch(1 0 0 / 0.06)'
        }}
      >
        <button
          type="button"
          onClick={() => handleScoringModeChange('recommended')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            scoringMode === 'recommended'
              ? 'text-hextech-gold'
              : 'text-muted-foreground hover:text-foreground'
          }`}
          style={
            scoringMode === 'recommended'
              ? {
                  background: 'oklch(0.75 0.18 85 / 0.12)',
                  border: '1px solid oklch(0.75 0.18 85 / 0.25)',
                  boxShadow: '0 0 12px oklch(0.75 0.18 85 / 0.08)'
                }
              : { border: '1px solid transparent' }
          }
        >
          <Star size={13} />
          Recomendado
        </button>
        <button
          type="button"
          onClick={() => handleScoringModeChange('custom')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            scoringMode === 'custom'
              ? 'text-hextech-blue'
              : 'text-muted-foreground hover:text-foreground'
          }`}
          style={
            scoringMode === 'custom'
              ? {
                  background: 'oklch(0.65 0.2 250 / 0.12)',
                  border: '1px solid oklch(0.65 0.2 250 / 0.3)'
                }
              : { border: '1px solid transparent' }
          }
        >
          <SlidersHorizontal size={13} />
          Personalizado
        </button>
      </div>

      {/* Recommended preset grid */}
      {scoringMode === 'recommended' && (
        <div className="grid grid-cols-3 gap-2">
          {scoringFields.map(field => {
            const val = RECOMMENDED_SCORING[field.name];
            const isPositive = val >= 0;
            return (
              <div
                key={field.name}
                className="flex flex-col items-center gap-1 rounded-xl py-3 px-2"
                style={{
                  background: isPositive
                    ? 'oklch(0.55 0.15 145 / 0.08)'
                    : 'oklch(0.6 0.22 25 / 0.08)',
                  border: `1px solid ${isPositive ? 'oklch(0.55 0.15 145 / 0.2)' : 'oklch(0.6 0.22 25 / 0.2)'}`
                }}
              >
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
                  {field.label}
                </span>
                <span
                  className="text-base font-mono font-bold"
                  style={{
                    color: isPositive
                      ? 'var(--positive, oklch(0.65 0.18 145))'
                      : 'var(--negative, oklch(0.65 0.22 25))'
                  }}
                >
                  {val >= 0 ? '+' : ''}
                  {val}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Custom scoring steppers */}
      {scoringMode === 'custom' && (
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
              <span className="text-xs text-muted-foreground">
                {field.unit}
              </span>
            </div>
          ))}
        </div>
      )}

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
