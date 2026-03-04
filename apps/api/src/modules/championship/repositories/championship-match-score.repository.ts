import type { ChampionshipMatchScore } from '../entities/championship-match-score.entity.js';

export type CreateScoreData = {
  championshipMemberId: string;
  matchParticipantId: string;
  points: number;
  breakdown: Record<string, number>;
};

export abstract class ChampionshipMatchScoreRepository {
  abstract create(data: CreateScoreData): Promise<ChampionshipMatchScore>;
  abstract findByMemberAndParticipant(
    memberId: string,
    participantId: string
  ): Promise<ChampionshipMatchScore | null>;
  abstract findProcessedMatchIds(memberId: string): Promise<string[]>;
  abstract sumPointsByMemberId(memberId: string): Promise<number>;
}
