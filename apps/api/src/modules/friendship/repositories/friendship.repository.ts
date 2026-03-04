import type { Friendship } from '../../../generated/prisma/client.js';

export type FriendshipWithUsers = Friendship & {
  requester: { id: string; name: string; image: string | null };
  addressee: { id: string; name: string; image: string | null };
};

export abstract class FriendshipRepository {
  abstract findById(id: string): Promise<FriendshipWithUsers | null>;
  abstract findByUsers(
    requesterId: string,
    addresseeId: string
  ): Promise<Friendship | null>;
  abstract findFriends(userId: string): Promise<FriendshipWithUsers[]>;
  abstract findPendingReceived(userId: string): Promise<FriendshipWithUsers[]>;
  abstract findPendingSent(userId: string): Promise<FriendshipWithUsers[]>;
  abstract create(data: {
    requesterId: string;
    addresseeId: string;
  }): Promise<FriendshipWithUsers>;
  abstract updateStatus(
    id: string,
    status: string
  ): Promise<FriendshipWithUsers>;
  abstract delete(id: string): Promise<void>;
  abstract areFriends(userIdA: string, userIdB: string): Promise<boolean>;
}
