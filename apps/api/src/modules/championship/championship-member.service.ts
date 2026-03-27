import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException
} from '@nestjs/common';
import { FriendshipService } from '../friendship/friendship.service';
import { RiotAccountService } from '../riot-account/riot-account.service';
import { ChampionshipService } from './championship.service';
import { ChampionshipScoreService } from './championship-score.service';
import type { ChampionshipMemberResponseDto } from './dto/championship-member-response.dto';
import type { ChampionshipScoreResponseDto } from './dto/championship-score-response.dto';
import type { InviteMemberDto } from './dto/invite-member.dto';
import { ChampionshipMemberRepository } from './repositories/championship-member.repository';
import { ChampionshipRepository } from './repositories/championship.repository';
import { PaginatedResponseDto } from '../../shared/dto/paginated-response.dto';

@Injectable()
export class ChampionshipMemberService {
  constructor(
    private readonly memberRepository: ChampionshipMemberRepository,
    private readonly championshipRepository: ChampionshipRepository,
    private readonly championshipService: ChampionshipService,
    private readonly friendshipService: FriendshipService,
    private readonly riotAccountService: RiotAccountService,
    private readonly scoreService: ChampionshipScoreService
  ) {}

  async invite(
    championshipId: string,
    ownerId: string,
    dto: InviteMemberDto
  ): Promise<ChampionshipMemberResponseDto> {
    const championship = await this.championshipService.assertOwner(
      championshipId,
      ownerId
    );

    if (championship.status === 'FINISHED') {
      throw new ConflictException(
        'Não é possível convidar membros para um campeonato finalizado'
      );
    }

    const { userId } = dto;

    // Check friendship
    const areFriends = await this.friendshipService.areFriends(ownerId, userId);
    if (!areFriends) {
      throw new ForbiddenException(
        'Você só pode convidar amigos para o campeonato'
      );
    }

    // Check if already a member
    const existing = await this.memberRepository.findByChampionshipAndUser(
      championshipId,
      userId
    );
    if (existing) {
      throw new ConflictException('Este usuário já é membro ou foi convidado');
    }

    // Invited user must have a verified riot account
    const riotAccount =
      await this.riotAccountService.findVerifiedByUserId(userId);
    if (!riotAccount) {
      throw new BadRequestException(
        'O usuário convidado precisa ter uma conta Riot verificada'
      );
    }

    return this.memberRepository.create({
      championshipId,
      userId,
      riotAccountId: riotAccount.id,
      role: 'MEMBER',
      inviteStatus: 'PENDING'
    });
  }

  async findByChampionshipId(
    championshipId: string,
    userId: string,
    page: number,
    limit: number
  ): Promise<PaginatedResponseDto<ChampionshipMemberResponseDto>> {
    await this.championshipService.assertMember(championshipId, userId);
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.memberRepository.findByChampionshipId(championshipId, {
        skip,
        take: limit
      }),
      this.memberRepository.countByChampionshipId(championshipId)
    ]);
    return new PaginatedResponseDto(data, total, page, limit);
  }

  async getMemberScores(
    championshipId: string,
    memberId: string,
    userId: string,
    page: number,
    limit: number
  ): Promise<PaginatedResponseDto<ChampionshipScoreResponseDto>> {
    await this.championshipService.assertMember(championshipId, userId);
    const member = await this.findMemberOrThrow(memberId);
    this.assertBelongsToChampionship(member, championshipId);
    return this.scoreService.findByMemberId(memberId, page, limit);
  }

  async accept(
    championshipId: string,
    memberId: string,
    userId: string
  ): Promise<ChampionshipMemberResponseDto> {
    const member = await this.findMemberOrThrow(memberId);
    this.assertBelongsToChampionship(member, championshipId);

    if (member.userId !== userId) {
      throw new ForbiddenException('Apenas o convidado pode aceitar o convite');
    }
    if (member.inviteStatus !== 'PENDING') {
      throw new ConflictException('Este convite não está pendente');
    }

    return this.memberRepository.updateInviteStatus(memberId, 'ACCEPTED');
  }

  async decline(
    championshipId: string,
    memberId: string,
    userId: string
  ): Promise<ChampionshipMemberResponseDto> {
    const member = await this.findMemberOrThrow(memberId);
    this.assertBelongsToChampionship(member, championshipId);

    if (member.userId !== userId) {
      throw new ForbiddenException('Apenas o convidado pode recusar o convite');
    }
    if (member.inviteStatus !== 'PENDING') {
      throw new ConflictException('Este convite não está pendente');
    }

    return this.memberRepository.updateInviteStatus(memberId, 'DECLINED');
  }

  async remove(
    championshipId: string,
    memberId: string,
    requesterId: string
  ): Promise<void> {
    const member = await this.findMemberOrThrow(memberId);
    this.assertBelongsToChampionship(member, championshipId);

    const championship =
      await this.championshipRepository.findById(championshipId);
    if (!championship) throw new NotFoundException('Campeonato não encontrado');

    if (championship.status === 'ACTIVE') {
      throw new ConflictException(
        'Não é possível sair ou remover membros de um campeonato em andamento'
      );
    }

    const isOwner = championship.ownerId === requesterId;
    const isSelf = member.userId === requesterId;

    if (!isOwner && !isSelf) {
      throw new ForbiddenException(
        'Apenas o dono pode remover membros, ou o próprio membro pode sair'
      );
    }

    if (isOwner && member.role === 'OWNER') {
      throw new ForbiddenException('O dono não pode se remover do campeonato');
    }

    await this.memberRepository.delete(memberId);
  }

  // ──────────────────────── helpers ────────────────────────

  private async findMemberOrThrow(memberId: string) {
    const member = await this.memberRepository.findById(memberId);
    if (!member) throw new NotFoundException('Membro não encontrado');
    return member;
  }

  private assertBelongsToChampionship(
    member: { championshipId: string },
    championshipId: string
  ) {
    if (member.championshipId !== championshipId) {
      throw new ForbiddenException(
        'Este membro não pertence a este campeonato'
      );
    }
  }
}
