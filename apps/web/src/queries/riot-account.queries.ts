import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { riotAccountService } from '@/services/riot-account.service';
import type { LinkRiotAccountData } from '@/types/riot-account.types';

export const riotAccountKeys = {
  all: ['riot-accounts'] as const,
  me: () => [...riotAccountKeys.all, 'me'] as const
};

export function useRiotAccount() {
  return useQuery({
    queryKey: riotAccountKeys.me(),
    queryFn: () => riotAccountService.getMe(),
    staleTime: 5 * 60 * 1000,
    retry: false
  });
}

export function useLinkRiotAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: LinkRiotAccountData) => riotAccountService.link(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: riotAccountKeys.all })
  });
}

export function useVerifyRiotAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => riotAccountService.verify(),
    onSuccess: () => qc.invalidateQueries({ queryKey: riotAccountKeys.all })
  });
}
