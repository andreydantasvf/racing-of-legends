import { Injectable } from '@nestjs/common';
import type { InviteStatus } from '@repo/types';
import { PrismaService } from '../../../database/prisma.service';
import {
  ChampionshipMemberRepository,
  type ChampionshipMemberWithDetails,
  type PendingInviteRaw,
  type CreateMemberData,
  type PaginationOptions
} from './championship-member.repository';
import type { ChampionshipMember } from '../entities/championship-member.entity.js';

const memberIncludes = {
  user: { select: { id: true, name: true, image: true } },
  riotAccount: {
    select: {
      id: true,
      gameName: true,
      tagLine: true,
      region: true,
      profileIconId: true,
      puuid: true
    }
  }
};

@Injectable()
export class PrismaChampionshipMemberRepository extends ChampionshipMemberRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  findById(id: string): Promise<ChampionshipMemberWithDetails | null> {
    return this.prisma.championshipMember.findUnique({
      where: { id },
      include: memberIncludes
    }) as Promise<ChampionshipMemberWithDetails | null>;
  }

  findByChampionshipId(
    championshipId: string,
    options?: PaginationOptions
  ): Promise<ChampionshipMemberWithDetails[]> {
    return this.prisma.championshipMember.findMany({
      where: { championshipId },
      include: memberIncludes,
      orderBy: { totalPoints: 'desc' },
      skip: options?.skip,
      take: options?.take
    }) as Promise<ChampionshipMemberWithDetails[]>;
  }

  countByChampionshipId(championshipId: string): Promise<number> {
    return this.prisma.championshipMember.count({ where: { championshipId } });
  }

  findByChampionshipAndUser(
    championshipId: string,
    userId: string
  ): Promise<ChampionshipMember | null> {
    return this.prisma.championshipMember.findUnique({
      where: { championshipId_userId: { championshipId, userId } }
    });
  }

  findAcceptedByChampionshipId(
    championshipId: string
  ): Promise<ChampionshipMemberWithDetails[]> {
    return this.prisma.championshipMember.findMany({
      where: { championshipId, inviteStatus: 'ACCEPTED' },
      include: memberIncludes,
      orderBy: { totalPoints: 'desc' }
    }) as Promise<ChampionshipMemberWithDetails[]>;
  }

  create(data: CreateMemberData): Promise<ChampionshipMemberWithDetails> {
    return this.prisma.championshipMember.create({
      data,
      include: memberIncludes
    }) as Promise<ChampionshipMemberWithDetails>;
  }

  updateInviteStatus(
    id: string,
    status: InviteStatus
  ): Promise<ChampionshipMemberWithDetails> {
    return this.prisma.championshipMember.update({
      where: { id },
      data: { inviteStatus: status },
      include: memberIncludes
    }) as Promise<ChampionshipMemberWithDetails>;
  }

  updateTotalPoints(
    id: string,
    totalPoints: number
  ): Promise<ChampionshipMember> {
    return this.prisma.championshipMember.update({
      where: { id },
      data: { totalPoints }
    });
  }

  async updateLastPolledAt(id: string): Promise<void> {
    await this.prisma.championshipMember.update({
      where: { id },
      data: { lastPolledAt: new Date() }
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.championshipMember.delete({ where: { id } });
  }

  async countAccepted(championshipId: string): Promise<number> {
    return this.prisma.championshipMember.count({
      where: { championshipId, inviteStatus: 'ACCEPTED' }
    });
  }

  findPendingForUser(userId: string): Promise<PendingInviteRaw[]> {
    return this.prisma.championshipMember.findMany({
      where: { userId, inviteStatus: 'PENDING' },
      include: {
        ...memberIncludes,
        championship: {
          include: {
            owner: { select: { id: true, name: true, image: true } },
            members: {
              where: { role: 'OWNER' },
              include: {
                riotAccount: {
                  select: { gameName: true, tagLine: true, profileIconId: true }
                }
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    }) as Promise<PendingInviteRaw[]>;
  }
}
