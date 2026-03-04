import type { ChampionshipMember } from '../entities/championship-member.entity.js';

export type ChampionshipMemberWithDetails = ChampionshipMember & {
  user: { id: string; name: string; image: string | null };
  riotAccount: {
    id: string;
    gameName: string;
    tagLine: string;
    region: string;
    profileIconId: number | null;
    puuid: string | null;
  };
};

export type CreateMemberData = {
  championshipId: string;
  userId: string;
  riotAccountId: string;
  role?: string;
  inviteStatus?: string;
};

export type PaginationOptions = { skip?: number; take?: number };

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
    status: string
  ): Promise<ChampionshipMemberWithDetails>;
  abstract updateTotalPoints(
    id: string,
    totalPoints: number
  ): Promise<ChampionshipMember>;
  abstract updateLastPolledAt(id: string): Promise<void>;
  abstract delete(id: string): Promise<void>;
  abstract countAccepted(championshipId: string): Promise<number>;
}
