import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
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
import { ChampionshipService } from './championship.service';
import { ChampionshipResponseDto } from './dto/championship-response.dto';
import { PendingInviteResponseDto } from './dto/pending-invite-response.dto';
import { CreateChampionshipDto } from './dto/create-championship.dto';
import { UpdateChampionshipDto } from './dto/update-championship.dto';
import { PaginationQueryDto } from '../../shared/dto/pagination-query.dto';
import { PaginatedResponseDto } from '../../shared/dto/paginated-response.dto';

@ApiTags('championships')
@ApiCookieAuth('cookie-auth')
@ApiUnauthorizedResponse({ description: 'Sessão ausente ou expirada' })
@Controller('championships')
export class ChampionshipController {
  constructor(private readonly championshipService: ChampionshipService) {}

  @Post()
  @ApiOperation({
    summary: 'Criar campeonato (owner auto-adicionado como membro)'
  })
  @ApiCreatedResponse({ type: ChampionshipResponseDto })
  @ApiBadRequestResponse({
    description: 'Owner não possui conta Riot verificada'
  })
  create(
    @Session() session: UserSession,
    @Body() dto: CreateChampionshipDto
  ): Promise<ChampionshipResponseDto> {
    return this.championshipService.create(session.user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar meus campeonatos' })
  @ApiOkResponse({ type: PaginatedResponseDto })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: ['DRAFT', 'ACTIVE', 'FINISHED']
  })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  findAll(
    @Session() session: UserSession,
    @Query('status') status?: string,
    @Query() query?: PaginationQueryDto
  ): Promise<PaginatedResponseDto<ChampionshipResponseDto>> {
    return this.championshipService.findByUserId(
      session.user.id,
      status,
      query?.page,
      query?.limit
    );
  }

  @Get('pending-invites')
  @ApiOperation({ summary: 'Listar convites pendentes do usuário autenticado' })
  @ApiOkResponse({ type: PendingInviteResponseDto, isArray: true })
  getMyPendingInvites(
    @Session() session: UserSession
  ): Promise<PendingInviteResponseDto[]> {
    return this.championshipService.getMyPendingInvites(session.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalhes do campeonato (apenas membros)' })
  @ApiOkResponse({ type: ChampionshipResponseDto })
  @ApiNotFoundResponse({ description: 'Campeonato não encontrado' })
  @ApiForbiddenResponse({ description: 'Você não é membro deste campeonato' })
  findOne(
    @Session() session: UserSession,
    @Param('id') id: string
  ): Promise<ChampionshipResponseDto> {
    return this.championshipService.findById(id, session.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Editar campeonato (só owner, só DRAFT)' })
  @ApiOkResponse({ type: ChampionshipResponseDto })
  @ApiForbiddenResponse({ description: 'Apenas o dono pode editar' })
  @ApiConflictResponse({ description: 'Campeonato não está em DRAFT' })
  update(
    @Session() session: UserSession,
    @Param('id') id: string,
    @Body() dto: UpdateChampionshipDto
  ): Promise<ChampionshipResponseDto> {
    return this.championshipService.update(id, session.user.id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Excluir campeonato (só owner, só DRAFT)' })
  @ApiNoContentResponse({ description: 'Campeonato excluído com sucesso' })
  @ApiForbiddenResponse({ description: 'Apenas o dono pode excluir' })
  @ApiConflictResponse({ description: 'Campeonato não está em DRAFT' })
  delete(
    @Session() session: UserSession,
    @Param('id') id: string
  ): Promise<void> {
    return this.championshipService.delete(id, session.user.id);
  }

  @Post(':id/activate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Ativar campeonato: DRAFT → ACTIVE (mín. 2 membros)'
  })
  @ApiOkResponse({ type: ChampionshipResponseDto })
  @ApiBadRequestResponse({
    description: 'Menos de 2 membros com convite aceito'
  })
  @ApiForbiddenResponse({ description: 'Apenas o dono pode ativar' })
  @ApiConflictResponse({ description: 'Campeonato não está em DRAFT' })
  activate(
    @Session() session: UserSession,
    @Param('id') id: string
  ): Promise<ChampionshipResponseDto> {
    return this.championshipService.activate(id, session.user.id);
  }

  @Post(':id/finish')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Finalizar campeonato: ACTIVE → FINISHED' })
  @ApiOkResponse({ type: ChampionshipResponseDto })
  @ApiForbiddenResponse({ description: 'Apenas o dono pode finalizar' })
  @ApiConflictResponse({ description: 'Campeonato não está em ACTIVE' })
  finish(
    @Session() session: UserSession,
    @Param('id') id: string
  ): Promise<ChampionshipResponseDto> {
    return this.championshipService.finish(id, session.user.id);
  }
}
