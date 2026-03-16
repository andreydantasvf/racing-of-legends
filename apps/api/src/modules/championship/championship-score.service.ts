import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client.js';
import type { Championship } from './entities/championship.entity.js';
import type { ChampionshipMember } from './entities/championship-member.entity.js';
import type { MatchParticipant } from '../match/entities/match.entity.js';
import type { ChampionshipMatchScore } from './entities/championship-match-score.entity.js';
import { ChampionshipMatchScoreRepository } from './repositories/championship-match-score.repository';
import { ChampionshipMemberRepository } from './repositories/championship-member.repository';
import { PaginatedResponseDto } from '../../shared/dto/paginated-response.dto';
import type { ChampionshipScoreResponseDto } from './dto/championship-score-response.dto';

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function toBreakdown(json: Prisma.JsonValue): {
  kills: number;
  deaths: number;
  assists: number;
  win: number;
  loss: number;
  cs: number;
} {
  const b = json as Record<string, number>;
  return {
    kills: b.kills ?? 0,
    deaths: b.deaths ?? 0,
    assists: b.assists ?? 0,
    win: b.win ?? 0,
    loss: b.loss ?? 0,
    cs: b.cs ?? 0
  };
}

@Injectable()
export class ChampionshipScoreService {
  constructor(
    private readonly scoreRepository: ChampionshipMatchScoreRepository,
    private readonly memberRepository: ChampionshipMemberRepository
  ) {}

  /**
   * Pure calculation — no side effects.
   * Formula: kills*k + deaths*d + assists*a + win*w + csPerMin*c
   */
  calculateScore(
    participant: MatchParticipant,
    championship: Championship,
    gameDuration: number
  ): { points: number; breakdown: Record<string, number> } {
    if (participant.remake) {
      return {
        points: 0,
        breakdown: { kills: 0, deaths: 0, assists: 0, win: 0, loss: 0, cs: 0 }
      };
    }

    const gameDurationMin = gameDuration / 60;
    const csPerMin =
      (participant.totalMinionsKilled + participant.neutralMinionsKilled) /
      gameDurationMin;

    const kills = round2(participant.kills * championship.killPoints);
    const deaths = round2(participant.deaths * championship.deathPoints);
    const assists = round2(participant.assists * championship.assistPoints);
    const win = participant.win ? championship.winPoints : 0;
    const loss = participant.win ? 0 : championship.lossPoints;
    const cs = round2(csPerMin * championship.csPerMinPoints);

    const points = round2(kills + deaths + assists + win + loss + cs);
    const breakdown: Record<string, number> = {
      kills,
      deaths,
      assists,
      win,
      loss,
      cs
    };

    return { points, breakdown };
  }

  /**
   * Calculates score, persists ChampionshipMatchScore, and updates member totalPoints.
   */
  async calculateAndSave(
    member: ChampionshipMember,
    matchParticipant: MatchParticipant,
    championship: Championship,
    gameDuration: number
  ): Promise<ChampionshipMatchScore> {
    const { points, breakdown } = this.calculateScore(
      matchParticipant,
      championship,
      gameDuration
    );

    const score = await this.scoreRepository.create({
      championshipMemberId: member.id,
      matchParticipantId: matchParticipant.id,
      points,
      breakdown
    });

    const totalPoints = await this.scoreRepository.sumPointsByMemberId(
      member.id
    );
    await this.memberRepository.updateTotalPoints(member.id, totalPoints);

    return score;
  }

  /**
   * Returns paginated score history for a championship member.
   */
  async findByMemberId(
    memberId: string,
    page: number,
    limit: number
  ): Promise<PaginatedResponseDto<ChampionshipScoreResponseDto>> {
    const skip = (page - 1) * limit;

    const [scores, total] = await Promise.all([
      this.scoreRepository.findByMemberId(memberId, { skip, take: limit }),
      this.scoreRepository.countByMemberId(memberId)
    ]);

    const data: ChampionshipScoreResponseDto[] = scores.map(s => ({
      id: s.id,
      points: s.points,
      breakdown: toBreakdown(s.breakdown),
      match: {
        riotMatchId: s.matchParticipant.match.riotMatchId,
        gameMode: s.matchParticipant.match.gameMode,
        gameStartTime: s.matchParticipant.match.gameStartTime,
        gameDuration: s.matchParticipant.match.gameDuration
      },
      participant: {
        championName: s.matchParticipant.championName,
        kills: s.matchParticipant.kills,
        deaths: s.matchParticipant.deaths,
        assists: s.matchParticipant.assists,
        totalMinionsKilled: s.matchParticipant.totalMinionsKilled,
        neutralMinionsKilled: s.matchParticipant.neutralMinionsKilled,
        win: s.matchParticipant.win,
        remake: s.matchParticipant.remake
      },
      createdAt: s.createdAt
    }));

    return new PaginatedResponseDto(data, total, page, limit);
  }
}
