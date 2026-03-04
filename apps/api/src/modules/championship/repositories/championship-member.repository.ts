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

export abstract class ChampionshipMemberRepository {
  abstract findById(id: string): Promise<ChampionshipMemberWithDetails | null>;
  abstract findByChampionshipId(
    championshipId: string
  ): Promise<ChampionshipMemberWithDetails[]>;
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
  abstract delete(id: string): Promise<void>;
  abstract countAccepted(championshipId: string): Promise<number>;
}
