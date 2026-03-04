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
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse
} from '@nestjs/swagger';
import { Session } from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { CreateFriendshipDto } from './dto/create-friendship.dto';
import { FriendshipResponseDto } from './dto/friendship-response.dto';
import { FriendshipService } from './friendship.service';
import { PaginationQueryDto } from '../../shared/dto/pagination-query.dto';
import { PaginatedResponseDto } from '../../shared/dto/paginated-response.dto';

@ApiTags('friendships')
@ApiCookieAuth('cookie-auth')
@ApiUnauthorizedResponse({ description: 'Sessão ausente ou expirada' })
@ApiTooManyRequestsResponse({ description: 'Rate limit excedido' })
@Controller('friendships')
export class FriendshipController {
  constructor(private readonly friendshipService: FriendshipService) {}

  @Post()
  @ApiOperation({ summary: 'Enviar pedido de amizade' })
  @ApiCreatedResponse({ type: FriendshipResponseDto })
  @ApiBadRequestResponse({
    description: 'Não é possível enviar pedido para si mesmo'
  })
  @ApiNotFoundResponse({ description: 'Usuário destinatário não encontrado' })
  @ApiConflictResponse({ description: 'Amizade ou pedido já existente' })
  create(
    @Session() session: UserSession,
    @Body() dto: CreateFriendshipDto
  ): Promise<FriendshipResponseDto> {
    return this.friendshipService.create(session.user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar amigos (status ACCEPTED)' })
  @ApiOkResponse({ type: PaginatedResponseDto })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  findFriends(
    @Session() session: UserSession,
    @Query() query: PaginationQueryDto
  ): Promise<PaginatedResponseDto<FriendshipResponseDto>> {
    return this.friendshipService.findFriends(
      session.user.id,
      query.page,
      query.limit
    );
  }

  @Get('pending')
  @ApiOperation({ summary: 'Pedidos de amizade recebidos pendentes' })
  @ApiOkResponse({ type: PaginatedResponseDto })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  findPendingReceived(
    @Session() session: UserSession,
    @Query() query: PaginationQueryDto
  ): Promise<PaginatedResponseDto<FriendshipResponseDto>> {
    return this.friendshipService.findPendingReceived(
      session.user.id,
      query.page,
      query.limit
    );
  }

  @Get('sent')
  @ApiOperation({ summary: 'Pedidos de amizade enviados' })
  @ApiOkResponse({ type: PaginatedResponseDto })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  findPendingSent(
    @Session() session: UserSession,
    @Query() query: PaginationQueryDto
  ): Promise<PaginatedResponseDto<FriendshipResponseDto>> {
    return this.friendshipService.findPendingSent(
      session.user.id,
      query.page,
      query.limit
    );
  }

  @Patch(':id/accept')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Aceitar pedido de amizade' })
  @ApiOkResponse({ type: FriendshipResponseDto })
  @ApiNotFoundResponse({ description: 'Pedido de amizade não encontrado' })
  @ApiForbiddenResponse({ description: 'Apenas o destinatário pode aceitar' })
  @ApiConflictResponse({ description: 'Pedido não está pendente' })
  accept(
    @Session() session: UserSession,
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<FriendshipResponseDto> {
    return this.friendshipService.accept(id, session.user.id);
  }

  @Patch(':id/reject')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rejeitar pedido de amizade' })
  @ApiOkResponse({ type: FriendshipResponseDto })
  @ApiNotFoundResponse({ description: 'Pedido de amizade não encontrado' })
  @ApiForbiddenResponse({ description: 'Apenas o destinatário pode rejeitar' })
  @ApiConflictResponse({ description: 'Pedido não está pendente' })
  reject(
    @Session() session: UserSession,
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<FriendshipResponseDto> {
    return this.friendshipService.reject(id, session.user.id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Desfazer amizade ou cancelar pedido' })
  @ApiNoContentResponse({ description: 'Amizade/pedido removido com sucesso' })
  @ApiNotFoundResponse({ description: 'Pedido de amizade não encontrado' })
  @ApiForbiddenResponse({
    description: 'Sem permissão para remover esta amizade'
  })
  delete(
    @Session() session: UserSession,
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<void> {
    return this.friendshipService.delete(id, session.user.id);
  }
}
