import { z } from 'zod';

export const createChampionshipSchema = z.object({
  name: z.string().min(1, 'Nome obrigatório').max(100, 'Máximo 100 caracteres'),
  gameMode: z.enum(['RANKED_SOLO_5x5', 'RANKED_FLEX_5x5']),
  endDate: z.string().min(1, 'Data de fim obrigatória'),
  killPoints: z.number().min(-10).max(10),
  deathPoints: z.number().min(-10).max(10),
  assistPoints: z.number().min(-10).max(10),
  winPoints: z.number().min(0).max(20),
  lossPoints: z.number().min(-10).max(0),
  csPerMinPoints: z.number().min(0).max(5)
});

export const updateChampionshipSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  endDate: z.string().optional(),
  killPoints: z.number().min(-10).max(10).optional(),
  deathPoints: z.number().min(-10).max(10).optional(),
  assistPoints: z.number().min(-10).max(10).optional(),
  winPoints: z.number().min(0).max(20).optional(),
  lossPoints: z.number().min(-10).max(0).optional(),
  csPerMinPoints: z.number().min(0).max(5).optional()
});

export type CreateChampionshipInput = z.infer<typeof createChampionshipSchema>;
export type UpdateChampionshipInput = z.infer<typeof updateChampionshipSchema>;
