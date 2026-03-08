import { api } from '@/lib/api';
import type {
  Championship,
  CreateChampionshipData,
  UpdateChampionshipData,
  ChampionshipMember,
  ChampionshipScore,
  PendingInvite
} from '@/types/championship.types';
import type { PaginatedResponse } from '@/types/api.types';

function toQueryString(params?: Record<string, unknown>): string {
  if (!params) return '';
  const qs = new URLSearchParams(
    Object.entries(params)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => [k, String(v)])
  ).toString();
  return qs ? `?${qs}` : '';
}

export const championshipService = {
  list: (params?: { status?: string; page?: number; limit?: number }) =>
    api.get<PaginatedResponse<Championship>>(
      '/championships' + toQueryString(params)
    ),

  getById: (id: string) => api.get<Championship>(`/championships/${id}`),

  create: (data: CreateChampionshipData) =>
    api.post<Championship>('/championships', data),

  update: (id: string, data: UpdateChampionshipData) =>
    api.patch<Championship>(`/championships/${id}`, data),

  activate: (id: string) =>
    api.post<Championship>(`/championships/${id}/activate`, {}),

  finish: (id: string) =>
    api.post<Championship>(`/championships/${id}/finish`, {}),

  delete: (id: string) => api.delete<void>(`/championships/${id}`),

  listMembers: (id: string, params?: { page?: number; limit?: number }) =>
    api.get<PaginatedResponse<ChampionshipMember>>(
      `/championships/${id}/members` + toQueryString(params)
    ),

  inviteMember: (id: string, userId: string) =>
    api.post<ChampionshipMember>(`/championships/${id}/members`, { userId }),

  acceptInvite: (championshipId: string, memberId: string) =>
    api.patch<ChampionshipMember>(
      `/championships/${championshipId}/members/${memberId}/accept`,
      {}
    ),

  declineInvite: (championshipId: string, memberId: string) =>
    api.patch<ChampionshipMember>(
      `/championships/${championshipId}/members/${memberId}/decline`,
      {}
    ),

  removeMember: (id: string, memberId: string) =>
    api.delete<void>(`/championships/${id}/members/${memberId}`),

  getMemberScores: (
    id: string,
    memberId: string,
    params?: { page?: number; limit?: number }
  ) =>
    api.get<PaginatedResponse<ChampionshipScore>>(
      `/championships/${id}/members/${memberId}/scores` + toQueryString(params)
    ),

  getMyPendingInvites: () =>
    api.get<PendingInvite[]>('/championships/pending-invites')
};
