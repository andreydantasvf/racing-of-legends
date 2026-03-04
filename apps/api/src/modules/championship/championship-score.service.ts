import { Injectable } from '@nestjs/common';
import type { Championship } from './entities/championship.entity.js';
import type { ChampionshipMember } from './entities/championship-member.entity.js';
import type { MatchParticipant } from '../match/entities/match.entity.js';
import type { ChampionshipMatchScore } from './entities/championship-match-score.entity.js';
import { ChampionshipMatchScoreRepository } from './repositories/championship-match-score.repository';
import { ChampionshipMemberRepository } from './repositories/championship-member.repository';

function round2(n: number): number {
  return Math.round(n * 100) / 100;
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
    const gameDurationMin = gameDuration / 60;
    const csPerMin =
      (participant.totalMinionsKilled + participant.neutralMinionsKilled) /
      gameDurationMin;

    const kills = round2(participant.kills * championship.killPoints);
    const deaths = round2(participant.deaths * championship.deathPoints);
    const assists = round2(participant.assists * championship.assistPoints);
    const win = participant.win ? championship.winPoints : 0;
    const cs = round2(csPerMin * championship.csPerMinPoints);

    const points = round2(kills + deaths + assists + win + cs);
    const breakdown: Record<string, number> = {
      kills,
      deaths,
      assists,
      win,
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
}
