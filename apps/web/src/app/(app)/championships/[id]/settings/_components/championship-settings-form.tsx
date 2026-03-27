'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2, AlertTriangle } from 'lucide-react';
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

interface ChampionshipSettingsFormProps {
  championship: Championship;
  readOnly: boolean;
}

const gameModeLabel: Record<string, string> = {
  RANKED_SOLO_5x5: 'Ranked Solo/Duo',
  RANKED_FLEX_5x5: 'Ranked Flex'
};

const scoringFields: Array<{
  name: keyof Pick<
    UpdateChampionshipInput,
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

export function ChampionshipSettingsForm({
  championship,
  readOnly
}: ChampionshipSettingsFormProps) {
  const [apiError, setApiError] = useState<string | null>(null);
  const { mutate: update, isPending } = useUpdateChampionship(championship.id);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors }
  } = useForm<UpdateChampionshipInput>({
    resolver: zodResolver(updateChampionshipSchema),
    defaultValues: {
      name: championship.name,
      endDate: championship.endDate?.split('T')[0] ?? undefined,
      killPoints: championship.killPoints,
      deathPoints: championship.deathPoints,
      assistPoints: championship.assistPoints,
      winPoints: championship.winPoints,
      lossPoints: championship.lossPoints,
      csPerMinPoints: championship.csPerMinPoints
    }
  });

  function onSubmit(data: UpdateChampionshipInput) {
    setApiError(null);
    update(
      {
        ...data,
        ...(data.endDate ? { endDate: `${data.endDate}T23:59:59.999Z` } : {})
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
          <input
            type="date"
            {...register('endDate')}
            disabled={readOnly}
            className="w-full rounded-lg border border-arena-border bg-arena-surface px-3 py-2 text-sm outline-none focus:border-hextech-blue/50 transition-colors disabled:opacity-50"
          />
        </div>
      </div>

      {/* Scoring weights */}
      <div className="flex flex-col gap-4">
        <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
          Pontuação
        </p>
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
            <span className="text-xs text-muted-foreground">{field.unit}</span>
          </div>
        ))}
      </div>

      {apiError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {apiError}
        </div>
      )}

      <Button type="submit" disabled={readOnly || isPending}>
        {isPending && <Loader2 size={16} className="animate-spin mr-2" />}
        Salvar alterações
      </Button>
    </form>
  );
}
