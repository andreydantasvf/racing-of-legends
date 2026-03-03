import { Inject, Injectable, Logger } from '@nestjs/common';
import type Redis from 'ioredis';
import { REDIS_CLIENT } from '../redis/redis.constants';

const ACQUIRE_LUA = `
local sec_key = KEYS[1]
local win_key = KEYS[2]
local paused_key = KEYS[3]
local now = tonumber(ARGV[1])
local win_size = tonumber(ARGV[2])
local sec_limit = tonumber(ARGV[3])
local win_limit = tonumber(ARGV[4])

-- Check if paused (429 from Riot)
local paused_ttl = redis.call('PTTL', paused_key)
if paused_ttl > 0 then
  return paused_ttl
end

-- Clean expired entries from 2-min window
redis.call('ZREMRANGEBYSCORE', win_key, 0, now - win_size)

-- Check both limits
local sec_count = tonumber(redis.call('GET', sec_key) or '0')
local win_count = redis.call('ZCARD', win_key)

if sec_count < sec_limit and win_count < win_limit then
  -- Acquire permit
  redis.call('INCR', sec_key)
  redis.call('PEXPIRE', sec_key, 1000)
  redis.call('ZADD', win_key, now, now .. ':' .. math.random(1000000))
  return 0
end

-- Return wait hint
if sec_count >= sec_limit then
  local ttl = redis.call('PTTL', sec_key)
  return (ttl > 0) and ttl or 100
end

-- 2-min window full
local oldest = redis.call('ZRANGE', win_key, 0, 0, 'WITHSCORES')
if #oldest >= 2 then
  local wait = tonumber(oldest[2]) + win_size - now
  return (wait > 0) and wait or 100
end

return 1000
`;

@Injectable()
export class RiotRateLimiterService {
  private readonly logger = new Logger(RiotRateLimiterService.name);

  private readonly secKey = 'riot:rate:1s';
  private readonly winKey = 'riot:rate:2m';
  private readonly pausedKey = 'riot:rate:paused';

  private readonly perSecondLimit: number;
  private readonly perWindowLimit: number;
  private readonly windowMs: number;

  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {
    this.perSecondLimit = parseInt(
      process.env.RIOT_RATE_LIMIT_PER_SECOND ?? '15',
      10
    );
    this.perWindowLimit = parseInt(
      process.env.RIOT_RATE_LIMIT_PER_WINDOW ?? '75',
      10
    );
    this.windowMs = parseInt(
      process.env.RIOT_RATE_LIMIT_WINDOW_MS ?? '120000',
      10
    );
  }

  async waitForPermit(): Promise<void> {
    let attempts = 0;
    const maxAttempts = 300; // ~5 min max wait

    while (attempts < maxAttempts) {
      const waitMs = await this.tryAcquire();
      if (waitMs === 0) return;

      attempts++;
      const sleepTime = Math.min(waitMs, 2000);
      this.logger.debug(
        `Rate limit: waiting ${sleepTime}ms (attempt ${attempts})`
      );
      await this.sleep(sleepTime);
    }

    this.logger.error('Rate limiter: max attempts exceeded');
    throw new Error('Riot API rate limiter: max wait time exceeded');
  }

  async pause(ms: number): Promise<void> {
    this.logger.warn(`Pausing Riot API requests for ${ms}ms (429 received)`);
    await this.redis.set(this.pausedKey, '1', 'PX', ms);
  }

  private async tryAcquire(): Promise<number> {
    const now = Date.now();
    const result = await this.redis.eval(
      ACQUIRE_LUA,
      3,
      this.secKey,
      this.winKey,
      this.pausedKey,
      now.toString(),
      this.windowMs.toString(),
      this.perSecondLimit.toString(),
      this.perWindowLimit.toString()
    );
    return result as number;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
