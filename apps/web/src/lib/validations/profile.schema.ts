import { z } from 'zod';

export const updateProfileSchema = z.object({
  name: z
    .string()
    .min(2, 'Mínimo 2 caracteres')
    .max(100, 'Máximo 100 caracteres'),
  image: z.string().url('URL inválida').optional().or(z.literal(''))
});

export const updateRiotAccountSchema = z.object({
  gameName: z.string().min(1, 'Nome de invocador obrigatório'),
  tagLine: z.string().min(1, 'Tag obrigatória')
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type UpdateRiotAccountInput = z.infer<typeof updateRiotAccountSchema>;
