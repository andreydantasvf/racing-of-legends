import type {
  Match,
  MatchParticipant
} from '../../match/entities/match.entity.js';
import type { ChampionshipMatchScore } from '../entities/championship-match-score.entity.js';

export type CreateScoreData = {
  championshipMemberId: string;
  matchParticipantId: string;
  points: number;
  breakdown: Record<string, number>;
};

export type ChampionshipMatchScoreWithDetails = ChampionshipMatchScore & {
  matchParticipant: MatchParticipant & {
    match: Match;
  };
};

export abstract class ChampionshipMatchScoreRepository {
  abstract create(data: CreateScoreData): Promise<ChampionshipMatchScore>;
  abstract findByMemberAndParticipant(
    memberId: string,
    participantId: string
  ): Promise<ChampionshipMatchScore | null>;
  abstract findByMemberId(
    memberId: string,
    options?: { skip?: number; take?: number }
  ): Promise<ChampionshipMatchScoreWithDetails[]>;
  abstract countByMemberId(memberId: string): Promise<number>;
  abstract findProcessedMatchIds(memberId: string): Promise<string[]>;
  abstract sumPointsByMemberId(memberId: string): Promise<number>;
}
