import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import {
  MatchRepository,
  type CreateMatchData,
  type CreateMatchParticipantData,
  type MatchWithParticipants
} from './match.repository';

const participantSelect = {
  id: true,
  matchId: true,
  puuid: true,
  championName: true,
  kills: true,
  deaths: true,
  assists: true,
  totalMinionsKilled: true,
  neutralMinionsKilled: true,
  win: true,
  remake: true,
  createdAt: true
};

@Injectable()
export class PrismaMatchRepository extends MatchRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  findById(id: string): Promise<MatchWithParticipants | null> {
    return this.prisma.match.findUnique({
      where: { id },
      include: { participants: { select: participantSelect } }
    });
  }

  findByRiotMatchId(
    riotMatchId: string
  ): Promise<MatchWithParticipants | null> {
    return this.prisma.match.findUnique({
      where: { riotMatchId },
      include: { participants: { select: participantSelect } }
    });
  }

  async create(
    matchData: CreateMatchData,
    participants: Omit<CreateMatchParticipantData, 'matchId'>[]
  ): Promise<MatchWithParticipants> {
    return this.prisma.match.create({
      data: {
        ...matchData,
        participants: {
          createMany: { data: participants }
        }
      },
      include: { participants: { select: participantSelect } }
    });
  }
}
