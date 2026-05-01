import { Injectable, Logger } from '@nestjs/common';
import { RiotCacheService } from '../riot-cache/riot-cache.service';
import { RIOT_CACHE_TTL } from '../riot-cache/riot-cache.constants';
import { RiotQueueService } from '../riot-queue/riot-queue.service';
import { RiotJobPriority } from '../riot-queue/riot-queue.types';
import {
  type RiotRegion,
  type RiotPlatform,
  PLATFORM_TO_REGION
} from './riot-region.enum';
import type {
  RiotAccountResponse,
  RiotMatchResponse,
  RiotSummonerResponse
} from './riot-api.types';

@Injectable()
export class RiotApiService {
  private readonly logger = new Logger(RiotApiService.name);
  private readonly apiKey = process.env.RIOT_API_KEY;

  constructor(private readonly riotQueue: RiotQueueService) {}

  async getAccountByRiotId(
    region: RiotRegion,
    gameName: string,
    tagLine: string
  ): Promise<RiotAccountResponse | null> {
    const url = `https://${region}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`;
    const cacheKey = RiotCacheService.accountKey(region, gameName, tagLine);

    const result = await this.riotQueue.enqueue<RiotAccountResponse>(
      {
        url,
        headers: { 'X-Riot-Token': this.apiKey as string },
        cacheKey,
        cacheTtl: RIOT_CACHE_TTL.ACCOUNT
      },
      RiotJobPriority.CRITICAL
    );

    if (result.fromCache) {
      this.logger.debug(`Account cache hit: ${gameName}#${tagLine}`);
    }

    return result.data;
  }

  async getSummonerByPuuid(
    platform: RiotPlatform,
    puuid: string,
    priority: RiotJobPriority = RiotJobPriority.CRITICAL
  ): Promise<RiotSummonerResponse | null> {
    const url = `https://${platform}.api.riotgames.com/lol/summoner/v4/summoners/by-puuid/${encodeURIComponent(puuid)}`;
    const cacheKey = RiotCacheService.summonerKey(platform, puuid);

    const result = await this.riotQueue.enqueue<RiotSummonerResponse>(
      {
        url,
        headers: { 'X-Riot-Token': this.apiKey as string },
        cacheKey,
        cacheTtl: RIOT_CACHE_TTL.SUMMONER
      },
      priority
    );

    if (result.fromCache) {
      this.logger.debug(`Summoner cache hit: ${puuid}`);
    }

    return result.data;
  }

  async getMatchIdsByPuuid(
    region: RiotRegion,
    puuid: string,
    options?: { startTime?: number; queue?: number; count?: number },
    priority: RiotJobPriority = RiotJobPriority.CRITICAL
  ): Promise<string[]> {
    const params = new URLSearchParams();
    if (options?.startTime) params.set('startTime', String(options.startTime));
    if (options?.queue) params.set('queue', String(options.queue));
    if (options?.count) params.set('count', String(options.count));

    const query = params.toString() ? `?${params.toString()}` : '';
    const url = `https://${region}.api.riotgames.com/lol/match/v5/matches/by-puuid/${encodeURIComponent(puuid)}/ids${query}`;
    const cacheKey = RiotCacheService.matchIdsKey(region, puuid);

    const result = await this.riotQueue.enqueue<string[]>(
      {
        url,
        headers: { 'X-Riot-Token': this.apiKey as string },
        cacheKey,
        cacheTtl: RIOT_CACHE_TTL.MATCH_IDS
      },
      priority
    );

    if (result.fromCache) {
      this.logger.debug(`Match IDs cache hit: ${puuid}`);
    }

    return result.data ?? [];
  }

  async getMatchById(
    region: RiotRegion,
    matchId: string,
    priority: RiotJobPriority = RiotJobPriority.CRITICAL
  ): Promise<RiotMatchResponse | null> {
    const url = `https://${region}.api.riotgames.com/lol/match/v5/matches/${encodeURIComponent(matchId)}`;
    const cacheKey = RiotCacheService.matchDetailKey(matchId);

    const result = await this.riotQueue.enqueue<RiotMatchResponse>(
      {
        url,
        headers: { 'X-Riot-Token': this.apiKey as string },
        cacheKey,
        cacheTtl: RIOT_CACHE_TTL.MATCH_DETAIL
      },
      priority
    );

    if (result.fromCache) {
      this.logger.debug(`Match detail cache hit: ${matchId}`);
    }

    return result.data;
  }

  getRegionForPlatform(platform: RiotPlatform): RiotRegion {
    return PLATFORM_TO_REGION[platform];
  }
}
