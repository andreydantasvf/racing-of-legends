import { z } from 'zod';

export const addFriendSchema = z.object({
  addresseeId: z.string().min(1, 'ID de usuário inválido')
});

export type AddFriendInput = z.infer<typeof addFriendSchema>;
