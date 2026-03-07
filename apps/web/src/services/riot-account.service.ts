import { api, ApiError } from '@/lib/api';
import type {
  RiotAccount,
  LinkRiotAccountData
} from '@/types/riot-account.types';

export const riotAccountService = {
  getMe: async (): Promise<RiotAccount | null> => {
    try {
      return await api.get<RiotAccount>('/riot-accounts/me');
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null;
      throw err;
    }
  },

  link: (data: LinkRiotAccountData) =>
    api.post<RiotAccount>('/riot-accounts', data),

  verify: () => api.post<RiotAccount>('/riot-accounts/me/verify', {}),

  refresh: () => api.post<RiotAccount>('/riot-accounts/me/refresh', {}),

  unlink: () => api.delete<void>('/riot-accounts/me'),

  updateMe: (data: { gameName: string; tagLine: string }) =>
    api.patch<RiotAccount>('/riot-accounts/me', data)
};
