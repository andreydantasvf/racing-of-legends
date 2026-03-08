import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { friendshipService } from '@/services/friendship.service';
import type { CreateFriendshipData } from '@/types/friendship.types';

export const friendshipKeys = {
  all: ['friendships'] as const,
  accepted: () => [...friendshipKeys.all, 'accepted'] as const,
  pending: () => [...friendshipKeys.all, 'pending'] as const,
  sent: () => [...friendshipKeys.all, 'sent'] as const
};

export function useFriendships() {
  return useQuery({
    queryKey: friendshipKeys.accepted(),
    queryFn: friendshipService.list
  });
}

export function usePendingFriendships() {
  return useQuery({
    queryKey: friendshipKeys.pending(),
    queryFn: friendshipService.pending
  });
}

export function useSentFriendships() {
  return useQuery({
    queryKey: friendshipKeys.sent(),
    queryFn: friendshipService.sent
  });
}

export function useCreateFriendship() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateFriendshipData) => friendshipService.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: friendshipKeys.all })
  });
}

export function useAcceptFriendship() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => friendshipService.accept(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: friendshipKeys.all })
  });
}

export function useRejectFriendship() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => friendshipService.reject(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: friendshipKeys.all })
  });
}

export function useDeleteFriendship() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => friendshipService.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: friendshipKeys.all })
  });
}
