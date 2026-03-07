import type { User } from '@/types/user.types';
import { api } from '@/lib/api';

export interface UpdateUserData {
  name?: string;
  image?: string;
}

export const userService = {
  getMe: (): Promise<User> => api.get('/users/me'),
  getById: (id: string): Promise<User> => api.get(`/users/${id}`),
  updateMe: (data: UpdateUserData): Promise<User> =>
    api.patch('/users/me', data),
  deleteMe: (): Promise<void> => api.delete('/users/me')
};
