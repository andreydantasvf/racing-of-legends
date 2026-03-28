'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2, AlertTriangle, Star, SlidersHorizontal } from 'lucide-react';
import { DatePicker } from '@/components/shared/date-picker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NumberStepper } from '@/components/shared/number-stepper';
import { useUpdateChampionship } from '@/queries/championship.queries';
import {
  updateChampionshipSchema,
  type UpdateChampionshipInput
} from '@/lib/validations/championship.schema';
import type { Championship } from '@/types/championship.types';

const RECOMMENDED_SCORING = {
  killPoints: 2,
  deathPoints: -1,
  assistPoints: 1.5,
  winPoints: 5,
  lossPoints: -5,
  csPerMinPoints: 0.1
} as const;

type ScoringMode = 'recommended' | 'custom';

function isRecommendedPreset(c: Championship): boolean {
  return (
    c.killPoints === RECOMMENDED_SCORING.killPoints &&
    c.deathPoints === RECOMMENDED_SCORING.deathPoints &&
    c.assistPoints === RECOMMENDED_SCORING.assistPoints &&
    c.winPoints === RECOMMENDED_SCORING.winPoints &&
    c.lossPoints === RECOMMENDED_SCORING.lossPoints &&
    c.csPerMinPoints === RECOMMENDED_SCORING.csPerMinPoints
  );
}

interface ChampionshipSettingsFormProps {
  championship: Championship;
  readOnly: boolean;
}

const gameModeLabel: Record<string, string> = {
  RANKED_SOLO_5x5: 'Ranked Solo/Duo',
  RANKED_FLEX_5x5: 'Ranked Flex'
};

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

export function ChampionshipSettingsForm({
  championship,
  readOnly
}: ChampionshipSettingsFormProps) {
  const [apiError, setApiError] = useState<string | null>(null);
  const [scoringMode, setScoringMode] = useState<ScoringMode>(
    isRecommendedPreset(championship) ? 'recommended' : 'custom'
  );
  const { mutate: update, isPending } = useUpdateChampionship(championship.id);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors }
  } = useForm<UpdateChampionshipInput>({
    resolver: zodResolver(updateChampionshipSchema),
    defaultValues: {
      name: championship.name,
      endDate: championship.endDate
        ? (() => {
            const d = new Date(championship.endDate);
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          })()
        : undefined,
      killPoints: championship.killPoints,
      deathPoints: championship.deathPoints,
      assistPoints: championship.assistPoints,
      winPoints: championship.winPoints,
      lossPoints: championship.lossPoints,
      csPerMinPoints: championship.csPerMinPoints
    }
  });

  function handleScoringModeChange(mode: ScoringMode) {
    if (readOnly) return;
    setScoringMode(mode);
    if (mode === 'recommended') {
      for (const [key, val] of Object.entries(RECOMMENDED_SCORING)) {
        setValue(key as keyof typeof RECOMMENDED_SCORING, val);
      }
    }
  }

  function onSubmit(data: UpdateChampionshipInput) {
    setApiError(null);
    const endDate = data.endDate
      ? (() => {
          const [y, m, d] = data.endDate.split('-').map(Number);
          return new Date(y!, m! - 1, d, 23, 59, 59, 999).toISOString();
        })()
      : undefined;
    update(
      {
        ...data,
        ...(endDate ? { endDate } : {})
      },
      {
        onSuccess: () => toast.success('Salvo!'),
        onError: (err: unknown) => {
          const msg = err instanceof Error ? err.message : 'Erro ao salvar';
          setApiError(msg);
        }
      }
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      {readOnly && (
        <div className="flex items-start gap-3 rounded-lg border border-amber-700/30 bg-amber-950/30 p-3">
          <AlertTriangle size={16} className="text-amber-500 mt-0.5 shrink-0" />
          <p className="text-sm text-amber-400">
            Campeonato Em Andamento. Apenas visualização permitida.
          </p>
        </div>
      )}

      {/* Name */}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="name">Nome do campeonato</Label>
        <Input
          id="name"
          {...register('name')}
          disabled={readOnly}
          className={errors.name ? 'border-destructive' : ''}
        />
        {errors.name && (
          <p className="text-xs text-destructive">{errors.name.message}</p>
        )}
      </div>

      {/* Game Mode — read-only display */}
      <div className="flex flex-col gap-1.5">
        <Label>Modo de jogo</Label>
        <div className="rounded-lg border border-arena-border bg-arena-surface px-3 py-2 text-sm text-muted-foreground">
          {gameModeLabel[championship.gameMode] ?? championship.gameMode}
        </div>
      </div>

      {/* Dates */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <Label>Início</Label>
          <div className="rounded-lg border border-arena-border bg-arena-surface px-3 py-2 text-sm text-muted-foreground">
            {championship.startDate
              ? new Date(championship.startDate).toLocaleDateString('pt-BR', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })
              : 'Registrado ao ativar o campeonato'}
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Encerramento</Label>
          <Controller
            name="endDate"
            control={control}
            render={({ field }) => (
              <DatePicker
                value={field.value}
                onChange={field.onChange}
                disabled={readOnly}
                disablePast
                placeholder="Selecionar data de encerramento"
              />
            )}
          />
        </div>
      </div>

      {/* Scoring section */}
      <div className="flex flex-col gap-4">
        <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
          Pontuação
        </p>

        {readOnly ? (
          /* Read-only: display current values as grid, no toggle or buttons */
          <div className="grid grid-cols-3 gap-2">
            {scoringFields.map(field => {
              const val = championship[field.name];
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
        ) : (
          <>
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
                          value={f.value ?? 0}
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
          </>
        )}
      </div>

      {!readOnly && (
        <>
          {apiError && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {apiError}
            </div>
          )}
          <Button type="submit" disabled={isPending}>
            {isPending && <Loader2 size={16} className="animate-spin mr-2" />}
            Salvar alterações
          </Button>
        </>
      )}
    </form>
  );
}
