import { Inject, Injectable, Logger } from '@nestjs/common';
import type Redis from 'ioredis';
import { REDIS_CLIENT } from '../redis/redis.constants';
import { RIOT_CACHE_PREFIX } from './riot-cache.constants';

@Injectable()
export class RiotCacheService {
  private readonly logger = new Logger(RiotCacheService.name);

  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async get<T>(key: string): Promise<T | null> {
    const raw = await this.redis.get(key);
    if (!raw) return null;

    try {
      return JSON.parse(raw) as T;
    } catch {
      this.logger.warn(`Failed to parse cache value for key: ${key}`);
      await this.invalidate(key);
      return null;
    }
  }

  async set(key: string, data: unknown, ttlSeconds: number): Promise<void> {
    await this.redis.set(key, JSON.stringify(data), 'EX', ttlSeconds);
  }

  async invalidate(key: string): Promise<void> {
    await this.redis.del(key);
  }

  static accountKey(region: string, gameName: string, tagLine: string): string {
    return `${RIOT_CACHE_PREFIX}account:${region}:${gameName.toLowerCase()}:${tagLine.toLowerCase()}`;
  }

  static summonerKey(platform: string, puuid: string): string {
    return `${RIOT_CACHE_PREFIX}summoner:${platform}:${puuid}`;
  }

  static matchIdsKey(region: string, puuid: string): string {
    return `${RIOT_CACHE_PREFIX}match-ids:${region}:${puuid}`;
  }

  static matchDetailKey(matchId: string): string {
    return `${RIOT_CACHE_PREFIX}match:${matchId}`;
  }
}
