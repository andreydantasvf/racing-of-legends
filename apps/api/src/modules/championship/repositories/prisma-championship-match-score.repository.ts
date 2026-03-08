import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import {
  ChampionshipMatchScoreRepository,
  type ChampionshipMatchScoreWithDetails,
  type CreateScoreData
} from './championship-match-score.repository';
import type { ChampionshipMatchScore } from '../entities/championship-match-score.entity.js';

@Injectable()
export class PrismaChampionshipMatchScoreRepository extends ChampionshipMatchScoreRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  create(data: CreateScoreData): Promise<ChampionshipMatchScore> {
    return this.prisma.championshipMatchScore.create({ data });
  }

  findByMemberAndParticipant(
    memberId: string,
    participantId: string
  ): Promise<ChampionshipMatchScore | null> {
    return this.prisma.championshipMatchScore.findUnique({
      where: {
        championshipMemberId_matchParticipantId: {
          championshipMemberId: memberId,
          matchParticipantId: participantId
        }
      }
    });
  }

  findByMemberId(
    memberId: string,
    options?: { skip?: number; take?: number }
  ): Promise<ChampionshipMatchScoreWithDetails[]> {
    return this.prisma.championshipMatchScore.findMany({
      where: { championshipMemberId: memberId },
      include: {
        matchParticipant: { include: { match: true } }
      },
      orderBy: { matchParticipant: { match: { gameStartTime: 'desc' } } },
      skip: options?.skip,
      take: options?.take
    });
  }

  countByMemberId(memberId: string): Promise<number> {
    return this.prisma.championshipMatchScore.count({
      where: { championshipMemberId: memberId }
    });
  }

  async findProcessedMatchIds(memberId: string): Promise<string[]> {
    const scores = await this.prisma.championshipMatchScore.findMany({
      where: { championshipMemberId: memberId },
      include: {
        matchParticipant: {
          include: { match: { select: { riotMatchId: true } } }
        }
      }
    });

    return scores.map(s => s.matchParticipant.match.riotMatchId);
  }

  async sumPointsByMemberId(memberId: string): Promise<number> {
    const result = await this.prisma.championshipMatchScore.aggregate({
      where: { championshipMemberId: memberId },
      _sum: { points: true }
    });

    return result._sum.points ?? 0;
  }
}
