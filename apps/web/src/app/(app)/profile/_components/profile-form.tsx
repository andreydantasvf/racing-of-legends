'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useUpdateCurrentUser } from '@/queries/user.queries';
import {
  updateProfileSchema,
  type UpdateProfileInput
} from '@/lib/validations/profile.schema';
import type { Session } from '@/lib/session';

interface ProfileFormProps {
  user: Session['user'];
}

export function ProfileForm({ user }: ProfileFormProps) {
  const [apiError, setApiError] = useState<string | null>(null);
  const { mutate: updateUser, isPending } = useUpdateCurrentUser();

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: user.name,
      image: user.image ?? ''
    }
  });

  function onSubmit(data: UpdateProfileInput) {
    setApiError(null);
    updateUser(
      { name: data.name, image: data.image || undefined },
      {
        onSuccess: () => toast.success('Perfil atualizado!'),
        onError: (err: unknown) => {
          const msg = err instanceof Error ? err.message : 'Erro ao salvar';
          setApiError(msg);
        }
      }
    );
  }

  return (
    <div className="bg-arena-surface rounded-2xl p-6 border border-arena-border">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-5">
        Informações do perfil
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="name">Nome *</Label>
          <Input
            id="name"
            {...register('name')}
            placeholder="Seu nome"
            className={errors.name ? 'border-destructive' : ''}
          />
          {errors.name && (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="image">URL do avatar (opcional)</Label>
          <Input
            id="image"
            {...register('image')}
            placeholder="https://exemplo.com/avatar.jpg"
            className={errors.image ? 'border-destructive' : ''}
          />
          {errors.image && (
            <p className="text-xs text-destructive">{errors.image.message}</p>
          )}
        </div>

        {apiError && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            {apiError}
          </div>
        )}

        <Button type="submit" disabled={isPending} className="self-start">
          {isPending && <Loader2 size={14} className="animate-spin mr-2" />}
          Salvar alterações
        </Button>
      </form>
    </div>
  );
}
