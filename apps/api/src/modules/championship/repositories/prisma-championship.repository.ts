import { Injectable } from '@nestjs/common';
import type { Championship } from '../entities/championship.entity.js';
import { PrismaService } from '../../../database/prisma.service';
import {
  ChampionshipRepository,
  type CreateChampionshipData,
  type UpdateChampionshipData
} from './championship.repository';

@Injectable()
export class PrismaChampionshipRepository extends ChampionshipRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  findById(id: string): Promise<Championship | null> {
    return this.prisma.championship.findUnique({ where: { id } });
  }

  findAllActive(): Promise<Championship[]> {
    return this.prisma.championship.findMany({ where: { status: 'ACTIVE' } });
  }

  findByUserId(userId: string, status?: string): Promise<Championship[]> {
    return this.prisma.championship.findMany({
      where: {
        OR: [
          { ownerId: userId },
          { members: { some: { userId, inviteStatus: 'ACCEPTED' } } }
        ],
        ...(status ? { status } : {})
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  create(data: CreateChampionshipData): Promise<Championship> {
    return this.prisma.championship.create({ data });
  }

  update(id: string, data: UpdateChampionshipData): Promise<Championship> {
    return this.prisma.championship.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.championship.delete({ where: { id } });
  }
}
