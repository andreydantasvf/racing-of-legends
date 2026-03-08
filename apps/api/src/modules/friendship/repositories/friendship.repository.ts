import type { FriendshipStatus } from '@repo/types';
import type { Friendship } from '../entities/friendship.entity.js';

export type FriendshipWithUsers = Omit<Friendship, 'status'> & {
  status: FriendshipStatus;
  requester: { id: string; name: string; image: string | null };
  addressee: { id: string; name: string; image: string | null };
};

export type PaginationOptions = { skip?: number; take?: number };

export abstract class FriendshipRepository {
  abstract findById(id: string): Promise<FriendshipWithUsers | null>;
  abstract findByUsers(
    requesterId: string,
    addresseeId: string
  ): Promise<Friendship | null>;
  abstract findFriends(
    userId: string,
    options?: PaginationOptions
  ): Promise<FriendshipWithUsers[]>;
  abstract countFriends(userId: string): Promise<number>;
  abstract findPendingReceived(
    userId: string,
    options?: PaginationOptions
  ): Promise<FriendshipWithUsers[]>;
  abstract countPendingReceived(userId: string): Promise<number>;
  abstract findPendingSent(
    userId: string,
    options?: PaginationOptions
  ): Promise<FriendshipWithUsers[]>;
  abstract countPendingSent(userId: string): Promise<number>;
  abstract create(data: {
    requesterId: string;
    addresseeId: string;
  }): Promise<FriendshipWithUsers>;
  abstract updateStatus(
    id: string,
    status: FriendshipStatus
  ): Promise<FriendshipWithUsers>;
  abstract delete(id: string): Promise<void>;
  abstract areFriends(userIdA: string, userIdB: string): Promise<boolean>;
}
