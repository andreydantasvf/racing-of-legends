import type { UserSummary } from './user.js';

export type FriendshipStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

export interface FriendUser extends UserSummary {}

export interface Friendship {
  id: string;
  status: FriendshipStatus;
  requester: UserSummary;
  addressee: UserSummary;
  createdAt: string;
  updatedAt: string;
}
