import type { Match, MatchParticipant } from '../entities/match.entity.js';

export type MatchWithParticipants = Match & {
  participants: MatchParticipant[];
};

export type CreateMatchData = {
  riotMatchId: string;
  gameStartTime: Date;
  gameDuration: number;
  gameMode: string;
  queueId: number;
  platformId: string;
};

export type CreateMatchParticipantData = {
  matchId: string;
  puuid: string;
  championName: string;
  kills: number;
  deaths: number;
  assists: number;
  totalMinionsKilled: number;
  neutralMinionsKilled: number;
  win: boolean;
  remake: boolean;
};

export abstract class MatchRepository {
  abstract findById(id: string): Promise<MatchWithParticipants | null>;
  abstract findByRiotMatchId(
    riotMatchId: string
  ): Promise<MatchWithParticipants | null>;
  abstract create(
    matchData: CreateMatchData,
    participants: Omit<CreateMatchParticipantData, 'matchId'>[]
  ): Promise<MatchWithParticipants>;
}
