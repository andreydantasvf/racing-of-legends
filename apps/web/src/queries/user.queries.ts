import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userService } from '@/services/user.service';
import type { UpdateUserData } from '@/services/user.service';

export const userKeys = {
  all: ['users'] as const,
  me: () => [...userKeys.all, 'me'] as const,
  byId: (id: string) => [...userKeys.all, id] as const
};

export function useCurrentUser() {
  return useQuery({ queryKey: userKeys.me(), queryFn: userService.getMe });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: userKeys.byId(id),
    queryFn: () => userService.getById(id)
  });
}

export function useUpdateCurrentUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateUserData) => userService.updateMe(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: userKeys.me() })
  });
}

export function useDeleteCurrentUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => userService.deleteMe(),
    onSuccess: () => qc.clear()
  });
}
