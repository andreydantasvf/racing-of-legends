import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException
} from '@nestjs/common';
import { RiotAccountService } from '../riot-account/riot-account.service';
import type { ChampionshipResponseDto } from './dto/championship-response.dto';
import type { PendingInviteResponseDto } from './dto/pending-invite-response.dto';
import type { CreateChampionshipDto } from './dto/create-championship.dto';
import type { UpdateChampionshipDto } from './dto/update-championship.dto';
import { ChampionshipMemberRepository } from './repositories/championship-member.repository';
import { ChampionshipRepository } from './repositories/championship.repository';
import { PaginatedResponseDto } from '../../shared/dto/paginated-response.dto';

@Injectable()
export class ChampionshipService {
  constructor(
    private readonly championshipRepository: ChampionshipRepository,
    private readonly memberRepository: ChampionshipMemberRepository,
    private readonly riotAccountService: RiotAccountService
  ) {}

  // ──────────────────────── helpers ────────────────────────

  async assertOwner(championshipId: string, userId: string) {
    const championship = await this.findByIdOrThrow(championshipId);
    if (championship.ownerId !== userId) {
      throw new ForbiddenException('Apenas o dono pode realizar esta ação');
    }
    return championship;
  }

  async assertMember(championshipId: string, userId: string) {
    const member = await this.memberRepository.findByChampionshipAndUser(
      championshipId,
      userId
    );
    if (!member || member.inviteStatus !== 'ACCEPTED') {
      throw new ForbiddenException('Você não é membro deste campeonato');
    }
    return member;
  }

  private async findByIdOrThrow(id: string) {
    const championship = await this.championshipRepository.findById(id);
    if (!championship) throw new NotFoundException('Campeonato não encontrado');
    return championship;
  }

  private assertStatus(
    championship: { status: string; id: string },
    expected: string
  ) {
    if (championship.status !== expected) {
      throw new ConflictException(
        `O campeonato deve estar com status ${expected} para esta operação. Status atual: ${championship.status}`
      );
    }
  }

  private async toResponseDto(
    championship: Awaited<ReturnType<ChampionshipRepository['findById']>> &
      object
  ): Promise<ChampionshipResponseDto> {
    const memberCount = await this.memberRepository.countAccepted(
      championship.id
    );
    return { ...championship, memberCount } as ChampionshipResponseDto;
  }

  // ──────────────────────── CRUD ────────────────────────

  async create(
    ownerId: string,
    dto: CreateChampionshipDto
  ): Promise<ChampionshipResponseDto> {
    // Owner must have a verified riot account
    const riotAccount =
      await this.riotAccountService.findVerifiedByUserId(ownerId);
    if (!riotAccount) {
      throw new BadRequestException(
        'Você precisa ter uma conta Riot verificada para criar um campeonato'
      );
    }

    const championship = await this.championshipRepository.create({
      ...dto,
      startDate: new Date(`${dto.startDate.slice(0, 10)}T00:00:00.000-03:00`),
      endDate: new Date(`${dto.endDate.slice(0, 10)}T23:59:59.999-03:00`),
      ownerId
    });

    // Auto-add owner as OWNER member with ACCEPTED status
    await this.memberRepository.create({
      championshipId: championship.id,
      userId: ownerId,
      riotAccountId: riotAccount.id,
      role: 'OWNER',
      inviteStatus: 'ACCEPTED'
    });

    return this.toResponseDto(championship);
  }

  async findByUserId(
    userId: string,
    status?: string,
    page?: number,
    limit?: number
  ): Promise<PaginatedResponseDto<ChampionshipResponseDto>> {
    const p = page ?? 1;
    const l = limit ?? 20;
    const skip = (p - 1) * l;
    const [championships, total] = await Promise.all([
      this.championshipRepository.findByUserId(userId, status, {
        skip,
        take: l
      }),
      this.championshipRepository.countByUserId(userId, status)
    ]);
    const data = await Promise.all(
      championships.map(c => this.toResponseDto(c))
    );
    return new PaginatedResponseDto(data, total, p, l);
  }

  async findById(id: string, userId: string): Promise<ChampionshipResponseDto> {
    await this.assertMember(id, userId);
    const championship = await this.findByIdOrThrow(id);
    return this.toResponseDto(championship);
  }

  async update(
    id: string,
    userId: string,
    dto: UpdateChampionshipDto
  ): Promise<ChampionshipResponseDto> {
    const championship = await this.assertOwner(id, userId);
    this.assertStatus(championship, 'DRAFT');

    if (dto.startDate || dto.endDate) {
      // Convert stored UTC dates back to BRT (UTC-3) for day comparison
      const toBrtDateStr = (d: Date) =>
        new Date(d.getTime() - 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
      const startStr = dto.startDate
        ? dto.startDate.slice(0, 10)
        : toBrtDateStr(championship.startDate);
      const endStr = dto.endDate
        ? dto.endDate.slice(0, 10)
        : toBrtDateStr(championship.endDate);
      if (endStr < startStr) {
        throw new BadRequestException(
          'endDate deve ser igual ou posterior a startDate'
        );
      }
    }

    const updated = await this.championshipRepository.update(id, {
      ...(dto.name !== undefined ? { name: dto.name } : {}),
      ...(dto.gameMode !== undefined ? { gameMode: dto.gameMode } : {}),
      ...(dto.killPoints !== undefined ? { killPoints: dto.killPoints } : {}),
      ...(dto.deathPoints !== undefined
        ? { deathPoints: dto.deathPoints }
        : {}),
      ...(dto.assistPoints !== undefined
        ? { assistPoints: dto.assistPoints }
        : {}),
      ...(dto.winPoints !== undefined ? { winPoints: dto.winPoints } : {}),
      ...(dto.lossPoints !== undefined ? { lossPoints: dto.lossPoints } : {}),
      ...(dto.csPerMinPoints !== undefined
        ? { csPerMinPoints: dto.csPerMinPoints }
        : {}),
      ...(dto.startDate
        ? {
            startDate: new Date(
              `${dto.startDate.slice(0, 10)}T00:00:00.000-03:00`
            )
          }
        : {}),
      ...(dto.endDate
        ? {
            endDate: new Date(`${dto.endDate.slice(0, 10)}T23:59:59.999-03:00`)
          }
        : {})
    });
    return this.toResponseDto(updated);
  }

  async delete(id: string, userId: string): Promise<void> {
    const championship = await this.assertOwner(id, userId);
    this.assertStatus(championship, 'DRAFT');
    await this.championshipRepository.delete(id);
  }

  async activate(id: string, userId: string): Promise<ChampionshipResponseDto> {
    const championship = await this.assertOwner(id, userId);
    this.assertStatus(championship, 'DRAFT');

    const acceptedCount = await this.memberRepository.countAccepted(id);
    if (acceptedCount < 2) {
      throw new BadRequestException(
        'O campeonato precisa de pelo menos 2 membros com convite aceito para ser ativado'
      );
    }

    const updated = await this.championshipRepository.update(id, {
      status: 'ACTIVE'
    });
    return this.toResponseDto(updated);
  }

  async getMyPendingInvites(
    userId: string
  ): Promise<PendingInviteResponseDto[]> {
    const invites = await this.memberRepository.findPendingForUser(userId);
    return Promise.all(
      invites.map(async invite => {
        const memberCount = await this.memberRepository.countAccepted(
          invite.championship.id
        );
        const ownerMember = invite.championship.members[0];
        return {
          id: invite.id,
          inviteStatus: 'PENDING' as const,
          createdAt: invite.createdAt,
          championship: { ...invite.championship, memberCount },
          invitedBy: {
            id: invite.championship.owner.id,
            name: invite.championship.owner.name,
            image: invite.championship.owner.image,
            riotAccount: ownerMember?.riotAccount ?? null
          }
        } as PendingInviteResponseDto;
      })
    );
  }

  async finish(id: string, userId: string): Promise<ChampionshipResponseDto> {
    const championship = await this.assertOwner(id, userId);
    this.assertStatus(championship, 'ACTIVE');

    const updated = await this.championshipRepository.update(id, {
      status: 'FINISHED'
    });
    return this.toResponseDto(updated);
  }
}
