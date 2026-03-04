import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query
} from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse
} from '@nestjs/swagger';
import { Session } from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { ChampionshipMemberService } from './championship-member.service';
import { ChampionshipMemberResponseDto } from './dto/championship-member-response.dto';
import { ChampionshipScoreResponseDto } from './dto/championship-score-response.dto';
import { InviteMemberDto } from './dto/invite-member.dto';
import { PaginationQueryDto } from '../../shared/dto/pagination-query.dto';
import { PaginatedResponseDto } from '../../shared/dto/paginated-response.dto';

@ApiTags('championship-members')
@ApiCookieAuth('cookie-auth')
@ApiUnauthorizedResponse({ description: 'Sessão ausente ou expirada' })
@Controller('championships/:championshipId/members')
export class ChampionshipMemberController {
  constructor(private readonly memberService: ChampionshipMemberService) {}

  @Post()
  @ApiOperation({
    summary: 'Convidar membro (só owner, só amigo com conta Riot verificada)'
  })
  @ApiCreatedResponse({ type: ChampionshipMemberResponseDto })
  @ApiForbiddenResponse({ description: 'Não é owner ou convidado não é amigo' })
  @ApiConflictResponse({
    description: 'Usuário já é membro ou campeonato finalizado'
  })
  @ApiNotFoundResponse({
    description: 'Convidado não possui conta Riot verificada'
  })
  invite(
    @Session() session: UserSession,
    @Param('championshipId', ParseUUIDPipe) championshipId: string,
    @Body() dto: InviteMemberDto
  ): Promise<ChampionshipMemberResponseDto> {
    return this.memberService.invite(championshipId, session.user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar membros e pontuações (apenas membros)' })
  @ApiOkResponse({ type: PaginatedResponseDto })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  @ApiForbiddenResponse({ description: 'Você não é membro deste campeonato' })
  findAll(
    @Session() session: UserSession,
    @Param('championshipId', ParseUUIDPipe) championshipId: string,
    @Query() query: PaginationQueryDto
  ): Promise<PaginatedResponseDto<ChampionshipMemberResponseDto>> {
    return this.memberService.findByChampionshipId(
      championshipId,
      session.user.id,
      query.page,
      query.limit
    );
  }

  @Patch(':memberId/accept')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Aceitar convite (só o convidado)' })
  @ApiOkResponse({ type: ChampionshipMemberResponseDto })
  @ApiForbiddenResponse({ description: 'Apenas o convidado pode aceitar' })
  @ApiConflictResponse({ description: 'Convite não está pendente' })
  @ApiNotFoundResponse({ description: 'Membro não encontrado' })
  accept(
    @Session() session: UserSession,
    @Param('championshipId', ParseUUIDPipe) championshipId: string,
    @Param('memberId', ParseUUIDPipe) memberId: string
  ): Promise<ChampionshipMemberResponseDto> {
    return this.memberService.accept(championshipId, memberId, session.user.id);
  }

  @Patch(':memberId/decline')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Recusar convite (só o convidado)' })
  @ApiOkResponse({ type: ChampionshipMemberResponseDto })
  @ApiForbiddenResponse({ description: 'Apenas o convidado pode recusar' })
  @ApiConflictResponse({ description: 'Convite não está pendente' })
  @ApiNotFoundResponse({ description: 'Membro não encontrado' })
  decline(
    @Session() session: UserSession,
    @Param('championshipId', ParseUUIDPipe) championshipId: string,
    @Param('memberId', ParseUUIDPipe) memberId: string
  ): Promise<ChampionshipMemberResponseDto> {
    return this.memberService.decline(
      championshipId,
      memberId,
      session.user.id
    );
  }

  @Get(':memberId/scores')
  @ApiOperation({
    summary:
      'Histórico de scores de um membro no campeonato (qualquer membro pode ver)'
  })
  @ApiOkResponse({ type: PaginatedResponseDto })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  @ApiForbiddenResponse({ description: 'Você não é membro deste campeonato' })
  @ApiNotFoundResponse({ description: 'Membro não encontrado' })
  getMemberScores(
    @Session() session: UserSession,
    @Param('championshipId', ParseUUIDPipe) championshipId: string,
    @Param('memberId', ParseUUIDPipe) memberId: string,
    @Query() query: PaginationQueryDto
  ): Promise<PaginatedResponseDto<ChampionshipScoreResponseDto>> {
    return this.memberService.getMemberScores(
      championshipId,
      memberId,
      session.user.id,
      query.page,
      query.limit
    );
  }

  @Delete(':memberId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary:
      'Sair ou remover membro (owner remove; membro sai. Proibido em ACTIVE)'
  })
  @ApiNoContentResponse({ description: 'Membro removido com sucesso' })
  @ApiForbiddenResponse({ description: 'Sem permissão para remover' })
  @ApiConflictResponse({
    description: 'Não é possível remover em campeonato ACTIVE'
  })
  @ApiNotFoundResponse({ description: 'Membro não encontrado' })
  remove(
    @Session() session: UserSession,
    @Param('championshipId', ParseUUIDPipe) championshipId: string,
    @Param('memberId', ParseUUIDPipe) memberId: string
  ): Promise<void> {
    return this.memberService.remove(championshipId, memberId, session.user.id);
  }
}
