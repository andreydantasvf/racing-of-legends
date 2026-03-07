import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { championshipService } from '@/services/championship.service';
import type { CreateChampionshipData } from '@/types/championship.types';

export const championshipKeys = {
  all: ['championships'] as const,
  list: (filters: object) =>
    [...championshipKeys.all, 'list', filters] as const,
  detail: (id: string) => [...championshipKeys.all, 'detail', id] as const,
  members: (id: string) => [...championshipKeys.detail(id), 'members'] as const
};

export function useChampionships(params?: {
  status?: string;
  page?: number;
  limit?: number;
}) {
  return useQuery({
    queryKey: championshipKeys.list(params ?? {}),
    queryFn: () => championshipService.list(params)
  });
}

export function useChampionship(id: string) {
  return useQuery({
    queryKey: championshipKeys.detail(id),
    queryFn: () => championshipService.getById(id)
  });
}

export function useCreateChampionship() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateChampionshipData) =>
      championshipService.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: championshipKeys.all })
  });
}

export function useDeleteChampionship() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => championshipService.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: championshipKeys.all })
  });
}
