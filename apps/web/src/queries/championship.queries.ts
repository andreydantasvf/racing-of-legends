import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { championshipService } from '@/services/championship.service';
import type {
  CreateChampionshipData,
  UpdateChampionshipData
} from '@/types/championship.types';

export const championshipKeys = {
  all: ['championships'] as const,
  list: (filters: object) =>
    [...championshipKeys.all, 'list', filters] as const,
  detail: (id: string) => [...championshipKeys.all, 'detail', id] as const,
  members: (id: string) => [...championshipKeys.detail(id), 'members'] as const,
  pendingInvites: () => [...championshipKeys.all, 'pending-invites'] as const,
  memberScores: (championshipId: string, memberId: string) =>
    [
      ...championshipKeys.all,
      championshipId,
      'members',
      memberId,
      'scores'
    ] as const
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

export function useUpdateChampionship(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateChampionshipData) =>
      championshipService.update(id, data),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: championshipKeys.detail(id) })
  });
}

export function useActivateChampionship() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => championshipService.activate(id),
    onSuccess: (_data, id) =>
      qc.invalidateQueries({ queryKey: championshipKeys.detail(id) })
  });
}

export function useFinishChampionship() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => championshipService.finish(id),
    onSuccess: (_data, id) =>
      qc.invalidateQueries({ queryKey: championshipKeys.detail(id) })
  });
}

export function useChampionshipMembers(
  id: string,
  params?: { page?: number; limit?: number }
) {
  return useQuery({
    queryKey: [...championshipKeys.members(id), params],
    queryFn: () => championshipService.listMembers(id, params)
  });
}

export function useInviteMember(championshipId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) =>
      championshipService.inviteMember(championshipId, userId),
    onSuccess: () =>
      qc.invalidateQueries({
        queryKey: championshipKeys.members(championshipId)
      })
  });
}

export function useRemoveMember(championshipId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (memberId: string) =>
      championshipService.removeMember(championshipId, memberId),
    onSuccess: () =>
      qc.invalidateQueries({
        queryKey: championshipKeys.members(championshipId)
      })
  });
}

export function useMemberScores(
  championshipId: string,
  memberId: string,
  params?: { page?: number; limit?: number }
) {
  return useQuery({
    queryKey: [
      ...championshipKeys.memberScores(championshipId, memberId),
      params
    ],
    queryFn: () =>
      championshipService.getMemberScores(championshipId, memberId, params),
    enabled: !!championshipId && !!memberId
  });
}

export function useMyPendingInvites() {
  return useQuery({
    queryKey: championshipKeys.pendingInvites(),
    queryFn: championshipService.getMyPendingInvites
  });
}

export function useAcceptInvite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      championshipId,
      memberId
    }: {
      championshipId: string;
      memberId: string;
    }) => championshipService.acceptInvite(championshipId, memberId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: championshipKeys.all });
    }
  });
}

export function useDeclineInvite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      championshipId,
      memberId
    }: {
      championshipId: string;
      memberId: string;
    }) => championshipService.declineInvite(championshipId, memberId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: championshipKeys.pendingInvites() });
    }
  });
}
