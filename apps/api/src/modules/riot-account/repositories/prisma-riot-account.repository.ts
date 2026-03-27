import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import type { RiotAccount } from '../../../generated/prisma/client.js';
import {
  RiotAccountRepository,
  type CreateRiotAccountData,
  type UpdateRiotAccountData
} from './riot-account.repository';

@Injectable()
export class PrismaRiotAccountRepository implements RiotAccountRepository {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string): Promise<RiotAccount | null> {
    return this.prisma.riotAccount.findUnique({ where: { id } });
  }

  findByUserId(userId: string): Promise<RiotAccount | null> {
    return this.prisma.riotAccount.findFirst({ where: { userId } });
  }

  findByPuuid(puuid: string): Promise<RiotAccount | null> {
    return this.prisma.riotAccount.findUnique({ where: { puuid } });
  }

  findAllVerified(): Promise<RiotAccount[]> {
    return this.prisma.riotAccount.findMany({
      where: { verified: true, puuid: { not: null } }
    });
  }

  create(data: CreateRiotAccountData): Promise<RiotAccount> {
    return this.prisma.riotAccount.create({ data });
  }

  update(id: string, data: UpdateRiotAccountData): Promise<RiotAccount> {
    return this.prisma.riotAccount.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.riotAccount.delete({ where: { id } });
  }
}
