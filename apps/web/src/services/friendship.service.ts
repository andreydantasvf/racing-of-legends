import type {
  Friendship,
  CreateFriendshipData
} from '@/types/friendship.types';
import { api } from '@/lib/api';

export const friendshipService = {
  list: (): Promise<Friendship[]> => api.get('/friendships'),
  pending: (): Promise<Friendship[]> => api.get('/friendships/pending'),
  sent: (): Promise<Friendship[]> => api.get('/friendships/sent'),
  create: (data: CreateFriendshipData): Promise<Friendship> =>
    api.post('/friendships', data),
  accept: (id: string): Promise<Friendship> =>
    api.patch(`/friendships/${id}/accept`, {}),
  reject: (id: string): Promise<Friendship> =>
    api.patch(`/friendships/${id}/reject`, {}),
  delete: (id: string): Promise<void> => api.delete(`/friendships/${id}`)
};
