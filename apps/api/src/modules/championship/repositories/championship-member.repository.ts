import type { MemberRole, InviteStatus } from '@repo/types';
import type { ChampionshipMember } from '../entities/championship-member.entity.js';
import type { Championship } from '../entities/championship.entity.js';

export type ChampionshipMemberWithDetails = Omit<
  ChampionshipMember,
  'role' | 'inviteStatus'
> & {
  role: MemberRole;
  inviteStatus: InviteStatus;
  user: { id: string; name: string; image: string | null };
  riotAccount: {
    id: string;
    gameName: string;
    tagLine: string;
    region: string;
    profileIconId: number | null;
    puuid: string | null;
  } | null;
};

export type CreateMemberData = {
  championshipId: string;
  userId: string;
  riotAccountId: string;
  role?: MemberRole;
  inviteStatus?: InviteStatus;
};

export type PaginationOptions = { skip?: number; take?: number };

export type InviterInfo = {
  id: string;
  name: string;
  image: string | null;
  riotAccount: {
    gameName: string;
    tagLine: string;
    profileIconId: number | null;
  } | null;
};

export type PendingInviteRaw = ChampionshipMemberWithDetails & {
  championship: Championship & {
    owner: { id: string; name: string; image: string | null };
    members: Array<{
      riotAccount: {
        gameName: string;
        tagLine: string;
        profileIconId: number | null;
      } | null;
    }>;
  };
};

export abstract class ChampionshipMemberRepository {
  abstract findById(id: string): Promise<ChampionshipMemberWithDetails | null>;
  abstract findByChampionshipId(
    championshipId: string,
    options?: PaginationOptions
  ): Promise<ChampionshipMemberWithDetails[]>;
  abstract countByChampionshipId(championshipId: string): Promise<number>;
  abstract findByChampionshipAndUser(
    championshipId: string,
    userId: string
  ): Promise<ChampionshipMember | null>;
  abstract findAcceptedByChampionshipId(
    championshipId: string
  ): Promise<ChampionshipMemberWithDetails[]>;
  abstract create(
    data: CreateMemberData
  ): Promise<ChampionshipMemberWithDetails>;
  abstract updateInviteStatus(
    id: string,
    status: InviteStatus
  ): Promise<ChampionshipMemberWithDetails>;
  abstract updateTotalPoints(
    id: string,
    totalPoints: number
  ): Promise<ChampionshipMember>;
  abstract updateLastPolledAt(id: string): Promise<void>;
  abstract delete(id: string): Promise<void>;
  abstract countAccepted(championshipId: string): Promise<number>;
  abstract findPendingForUser(userId: string): Promise<PendingInviteRaw[]>;
}
