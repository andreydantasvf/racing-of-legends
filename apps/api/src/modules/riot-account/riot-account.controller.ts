import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Session } from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { CreateRiotAccountDto } from './dto/create-riot-account.dto';
import { RiotAccountResponseDto } from './dto/riot-account-response.dto';
import { UpdateRiotAccountDto } from './dto/update-riot-account.dto';
import { RiotAccountService } from './riot-account.service';

@ApiTags('riot-accounts')
@ApiCookieAuth('cookie-auth')
@ApiUnauthorizedResponse({ description: 'Sessão ausente ou expirada' })
@ApiTooManyRequestsResponse({ description: 'Rate limit excedido' })
@Controller('riot-accounts')
export class RiotAccountController {
  constructor(private readonly riotAccountService: RiotAccountService) {}

  @Post()
  @Throttle({
    short: { limit: 2, ttl: 1000 },
    medium: { limit: 5, ttl: 60000 }
  })
  @ApiOperation({
    summary: 'Iniciar vinculação de conta Riot',
    description:
      'Valida a conta na Riot API e gera um ícone de verificação. O usuário deve trocar seu ícone de perfil e confirmar via POST /riot-accounts/me/verify'
  })
  @ApiCreatedResponse({ type: RiotAccountResponseDto })
  @ApiNotFoundResponse({ description: 'Conta Riot não encontrada' })
  @ApiConflictResponse({
    description:
      'Usuário já possui conta vinculada ou PUUID já vinculado a outro usuário'
  })
  @ApiServiceUnavailableResponse({
    description: 'Riot API indisponível ou rate limited'
  })
  create(
    @Session() session: UserSession,
    @Body() dto: CreateRiotAccountDto
  ): Promise<RiotAccountResponseDto> {
    return this.riotAccountService.create(session.user.id, dto);
  }

  @Post('me/verify')
  @Throttle({
    short: { limit: 2, ttl: 1000 },
    medium: { limit: 10, ttl: 60000 }
  })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Confirmar verificação por ícone de perfil',
    description:
      'Verifica se o ícone de perfil atual do invocador corresponde ao ícone de verificação gerado'
  })
  @ApiOkResponse({ type: RiotAccountResponseDto })
  @ApiNotFoundResponse({
    description: 'Nenhuma conta Riot encontrada para este usuário'
  })
  @ApiBadRequestResponse({
    description: 'Ícone de perfil não corresponde ao esperado'
  })
  @ApiConflictResponse({ description: 'Conta já verificada' })
  @ApiServiceUnavailableResponse({
    description: 'Riot API indisponível ou rate limited'
  })
  verify(@Session() session: UserSession): Promise<RiotAccountResponseDto> {
    return this.riotAccountService.verify(session.user.id);
  }

  @Get('me')
  @ApiOperation({ summary: 'Conta Riot vinculada do usuário autenticado' })
  @ApiOkResponse({ type: RiotAccountResponseDto })
  @ApiNotFoundResponse({ description: 'Nenhuma conta Riot vinculada' })
  getMe(@Session() session: UserSession): Promise<RiotAccountResponseDto> {
    return this.riotAccountService.findByUserId(session.user.id);
  }

  @Patch('me')
  @Throttle({
    short: { limit: 2, ttl: 1000 },
    medium: { limit: 5, ttl: 60000 }
  })
  @ApiOperation({
    summary: 'Atualizar gameName/tagLine',
    description: 'Re-verifica com a Riot API e confirma que o PUUID é o mesmo'
  })
  @ApiOkResponse({ type: RiotAccountResponseDto })
  @ApiNotFoundResponse({
    description: 'Nenhuma conta Riot vinculada ou conta não encontrada na Riot'
  })
  @ApiBadRequestResponse({
    description:
      'PUUID não corresponde — a nova gameName/tagLine aponta para outra conta'
  })
  @ApiServiceUnavailableResponse({
    description: 'Riot API indisponível ou rate limited'
  })
  updateMe(
    @Session() session: UserSession,
    @Body() dto: UpdateRiotAccountDto
  ): Promise<RiotAccountResponseDto> {
    return this.riotAccountService.update(session.user.id, dto);
  }

  @Delete('me')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Desvincular conta Riot' })
  @ApiNoContentResponse({ description: 'Conta desvinculada com sucesso' })
  @ApiNotFoundResponse({ description: 'Nenhuma conta Riot vinculada' })
  deleteMe(@Session() session: UserSession): Promise<void> {
    return this.riotAccountService.delete(session.user.id);
  }

  @Post('me/refresh')
  @Throttle({
    short: { limit: 1, ttl: 1000 },
    medium: { limit: 5, ttl: 60000 }
  })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Atualizar dados do invocador',
    description:
      'Busca profileIconId, summonerLevel e summonerId atualizados na Riot API'
  })
  @ApiOkResponse({ type: RiotAccountResponseDto })
  @ApiNotFoundResponse({
    description: 'Nenhuma conta Riot vinculada ou invocador não encontrado'
  })
  @ApiServiceUnavailableResponse({
    description: 'Riot API indisponível ou rate limited'
  })
  refresh(@Session() session: UserSession): Promise<RiotAccountResponseDto> {
    return this.riotAccountService.refreshSummonerData(session.user.id);
  }
}
