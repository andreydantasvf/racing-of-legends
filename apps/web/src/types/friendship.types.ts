export type FriendshipStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

export interface FriendUser {
  id: string;
  name: string;
  image: string | null;
}

export interface Friendship {
  id: string;
  status: FriendshipStatus;
  requester: FriendUser;
  addressee: FriendUser;
  createdAt: string;
}

export interface CreateFriendshipData {
  addresseeId: string;
}
