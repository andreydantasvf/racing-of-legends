import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException
} from '@nestjs/common';
import { RiotApiService } from '../../shared/riot/riot-api.service';
import { RiotCacheService } from '../../shared/riot-cache/riot-cache.service';
import {
  PLATFORM_TO_REGION,
  type RiotPlatform
} from '../../shared/riot/riot-region.enum';
import type { CreateRiotAccountDto } from './dto/create-riot-account.dto';
import type { RiotAccountResponseDto } from './dto/riot-account-response.dto';
import type { UpdateRiotAccountDto } from './dto/update-riot-account.dto';
import { RiotAccountRepository } from './repositories/riot-account.repository';

const VERIFICATION_ICON_IDS = Array.from({ length: 29 }, (_, i) => i);

@Injectable()
export class RiotAccountService {
  constructor(
    private readonly riotAccountRepository: RiotAccountRepository,
    private readonly riotApi: RiotApiService,
    private readonly riotCache: RiotCacheService
  ) {}

  async create(
    userId: string,
    dto: CreateRiotAccountDto
  ): Promise<RiotAccountResponseDto> {
    const existing = await this.riotAccountRepository.findByUserId(userId);
    if (existing) {
      throw new ConflictException('User already has a linked Riot account');
    }

    const region = PLATFORM_TO_REGION[dto.region];
    const riotAccount = await this.riotApi.getAccountByRiotId(
      region,
      dto.gameName,
      dto.tagLine
    );
    if (!riotAccount) {
      throw new NotFoundException('Riot account not found');
    }

    const existingByPuuid = await this.riotAccountRepository.findByPuuid(
      riotAccount.puuid
    );
    if (existingByPuuid) {
      throw new ConflictException(
        'This Riot account is already linked to another user'
      );
    }

    const summoner = await this.riotApi.getSummonerByPuuid(
      dto.region,
      riotAccount.puuid
    );

    const verificationIconId = this.generateVerificationIconId(
      summoner?.profileIconId
    );

    return this.riotAccountRepository.create({
      userId,
      gameName: riotAccount.gameName,
      tagLine: riotAccount.tagLine,
      puuid: riotAccount.puuid,
      region: dto.region,
      profileIconId: summoner?.profileIconId,
      summonerLevel: summoner?.summonerLevel,
      summonerId: summoner?.id,
      verified: false,
      verificationIconId
    });
  }

  async verify(userId: string): Promise<RiotAccountResponseDto> {
    const account = await this.riotAccountRepository.findByUserId(userId);
    if (!account) {
      throw new NotFoundException('No Riot account found for this user');
    }

    if (account.verified) {
      throw new ConflictException('Riot account is already verified');
    }

    if (!account.puuid || !account.verificationIconId) {
      throw new BadRequestException('Account is missing verification data');
    }

    // Invalidate summoner cache so we always read the current icon from Riot
    await this.riotCache.invalidate(
      RiotCacheService.summonerKey(account.region, account.puuid)
    );

    const summoner = await this.riotApi.getSummonerByPuuid(
      account.region as RiotPlatform,
      account.puuid
    );
    if (!summoner) {
      throw new NotFoundException('Summoner not found on Riot servers');
    }

    if (summoner.profileIconId !== account.verificationIconId) {
      throw new BadRequestException(
        `Profile icon does not match. Expected icon #${account.verificationIconId}, but found #${summoner.profileIconId}`
      );
    }

    return this.riotAccountRepository.update(account.id, {
      verified: true,
      verificationIconId: null,
      profileIconId: summoner.profileIconId,
      summonerLevel: summoner.summonerLevel,
      summonerId: summoner.id
    });
  }

  async findByUserId(userId: string): Promise<RiotAccountResponseDto> {
    const account = await this.riotAccountRepository.findByUserId(userId);
    if (!account) {
      throw new NotFoundException('No Riot account found for this user');
    }
    return account;
  }

  async findVerifiedByUserId(
    userId: string
  ): Promise<RiotAccountResponseDto | null> {
    const account = await this.riotAccountRepository.findByUserId(userId);
    if (!account || !account.verified) return null;
    return account;
  }

  async update(
    userId: string,
    dto: UpdateRiotAccountDto
  ): Promise<RiotAccountResponseDto> {
    const account = await this.riotAccountRepository.findByUserId(userId);
    if (!account) {
      throw new NotFoundException('No Riot account found for this user');
    }

    if (!account.puuid) {
      throw new BadRequestException('Account is missing PUUID data');
    }

    const region = PLATFORM_TO_REGION[account.region as RiotPlatform];
    const riotAccount = await this.riotApi.getAccountByRiotId(
      region,
      dto.gameName,
      dto.tagLine
    );
    if (!riotAccount) {
      throw new NotFoundException(
        'Riot account not found with the new name/tag'
      );
    }

    if (riotAccount.puuid !== account.puuid) {
      throw new BadRequestException(
        'PUUID mismatch — the new gameName/tagLine points to a different account. Delete and re-link instead'
      );
    }

    const summoner = await this.riotApi.getSummonerByPuuid(
      account.region as RiotPlatform,
      account.puuid
    );

    return this.riotAccountRepository.update(account.id, {
      gameName: riotAccount.gameName,
      tagLine: riotAccount.tagLine,
      profileIconId:
        summoner?.profileIconId ?? account.profileIconId ?? undefined,
      summonerLevel:
        summoner?.summonerLevel ?? account.summonerLevel ?? undefined,
      summonerId: summoner?.id ?? account.summonerId ?? undefined
    });
  }

  async delete(userId: string): Promise<void> {
    const account = await this.riotAccountRepository.findByUserId(userId);
    if (!account) {
      throw new NotFoundException('No Riot account found for this user');
    }
    await this.riotAccountRepository.delete(account.id);
  }

  async refreshSummonerData(userId: string): Promise<RiotAccountResponseDto> {
    const account = await this.riotAccountRepository.findByUserId(userId);
    if (!account) {
      throw new NotFoundException('No Riot account found for this user');
    }

    if (!account.puuid) {
      throw new BadRequestException('Account is missing PUUID data');
    }

    await this.riotCache.invalidate(
      RiotCacheService.summonerKey(account.region, account.puuid)
    );

    const summoner = await this.riotApi.getSummonerByPuuid(
      account.region as RiotPlatform,
      account.puuid
    );
    if (!summoner) {
      throw new NotFoundException('Summoner not found on Riot servers');
    }

    return this.riotAccountRepository.update(account.id, {
      profileIconId: summoner.profileIconId,
      summonerLevel: summoner.summonerLevel,
      summonerId: summoner.id
    });
  }

  private generateVerificationIconId(currentIconId?: number): number {
    const available = VERIFICATION_ICON_IDS.filter(id => id !== currentIconId);
    return available[Math.floor(Math.random() * available.length)] as number;
  }
}
