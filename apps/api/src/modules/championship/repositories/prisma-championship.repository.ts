import { Injectable } from '@nestjs/common';
import type { Championship } from '../entities/championship.entity.js';
import { PrismaService } from '../../../database/prisma.service';
import {
  ChampionshipRepository,
  type CreateChampionshipData,
  type UpdateChampionshipData,
  type PaginationOptions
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

  private userWhere(userId: string, status?: string) {
    return {
      OR: [
        { ownerId: userId },
        { members: { some: { userId, inviteStatus: 'ACCEPTED' } } }
      ],
      ...(status ? { status } : {})
    };
  }

  findByUserId(
    userId: string,
    status?: string,
    options?: PaginationOptions
  ): Promise<Championship[]> {
    return this.prisma.championship.findMany({
      where: this.userWhere(userId, status),
      orderBy: { createdAt: 'desc' },
      skip: options?.skip,
      take: options?.take
    });
  }

  countByUserId(userId: string, status?: string): Promise<number> {
    return this.prisma.championship.count({
      where: this.userWhere(userId, status)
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
