import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { RiotApiService } from '../../shared/riot/riot-api.service';
import { RiotCacheService } from '../../shared/riot-cache/riot-cache.service';
import { RiotJobPriority } from '../../shared/riot-queue/riot-queue.types';
import type { RiotPlatform } from '../../shared/riot/riot-region.enum';
import { RiotAccountRepository } from './repositories/riot-account.repository';

// Daily at 04:00 UTC (01:00 BRT) — off-peak, visual data only
const DAILY_REFRESH_CRON = '0 4 * * *';

@Injectable()
export class RiotAccountPollingService {
  private readonly logger = new Logger(RiotAccountPollingService.name);

  constructor(
    private readonly riotAccountRepository: RiotAccountRepository,
    private readonly riotApi: RiotApiService,
    private readonly riotCache: RiotCacheService
  ) {}

  @Cron(DAILY_REFRESH_CRON)
  async refreshAllSummonerData(): Promise<void> {
    const accounts = await this.riotAccountRepository.findAllVerified();
    this.logger.log(
      `Daily summoner refresh: ${accounts.length} verified account(s)`
    );

    for (const account of accounts) {
      if (!account.puuid) continue;

      try {
        await this.riotCache.invalidate(
          RiotCacheService.summonerKey(account.region, account.puuid)
        );

        const summoner = await this.riotApi.getSummonerByPuuid(
          account.region as RiotPlatform,
          account.puuid,
          RiotJobPriority.LOW
        );

        if (!summoner) {
          this.logger.warn(
            `Summoner not found for account ${account.id} (${account.gameName}#${account.tagLine})`
          );
          continue;
        }

        await this.riotAccountRepository.update(account.id, {
          profileIconId: summoner.profileIconId,
          summonerLevel: summoner.summonerLevel,
          summonerId: summoner.id
        });
      } catch (err) {
        this.logger.error(
          `Failed refreshing account ${account.id} (${account.gameName}#${account.tagLine}): ${(err as Error).message}`
        );
      }
    }

    this.logger.log('Daily summoner refresh complete');
  }
}
