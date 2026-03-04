import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { isAxiosError } from 'axios';
import type { Job } from 'bullmq';
import { HttpService } from '../http/http.service';
import { RiotCacheService } from '../riot-cache/riot-cache.service';
import { RiotRateLimiterService } from './riot-rate-limiter.service';
import type { RiotApiJobData, RiotApiJobResult } from './riot-queue.types';

@Processor('riot-api', {
  concurrency: 1
})
export class RiotQueueProcessor extends WorkerHost {
  private readonly logger = new Logger(RiotQueueProcessor.name);

  constructor(
    private readonly http: HttpService,
    private readonly cache: RiotCacheService,
    private readonly rateLimiter: RiotRateLimiterService
  ) {
    super();
  }

  async process(job: Job<RiotApiJobData>): Promise<RiotApiJobResult> {
    const { url, headers, cacheKey, cacheTtl } = job.data;

    // 1. Check cache
    if (cacheKey) {
      const cached = await this.cache.get(cacheKey);
      if (cached !== null) {
        this.logger.debug(`Cache hit: ${cacheKey}`);
        return { data: cached, fromCache: true };
      }
    }

    // 2. Wait for rate limit slot
    await this.rateLimiter.waitForPermit();

    // 3. Execute HTTP call
    try {
      const data = await this.http.get<unknown>(url, { headers });

      // 4. Cache on success
      if (cacheKey && cacheTtl && data) {
        await this.cache.set(cacheKey, data, cacheTtl);
      }

      return { data, fromCache: false };
    } catch (error) {
      if (isAxiosError(error)) {
        const status = error.response?.status;

        // 404 is a valid "not found" response
        if (status === 404) {
          return { data: null, fromCache: false };
        }

        // 429 — pause rate limiter and throw for BullMQ retry
        if (status === 429) {
          const retryAfter = error.response?.headers?.['retry-after'] as
            | string
            | undefined;
          const pauseMs = retryAfter ? parseInt(retryAfter, 10) * 1000 : 10_000;
          await this.rateLimiter.pause(pauseMs);
          this.logger.warn(`Riot API 429 on ${url} — pausing ${pauseMs}ms`);
          throw new Error(`RIOT_429:${pauseMs}`);
        }

        // Other errors — throw with status for caller to handle
        throw new Error(`RIOT_HTTP:${status}:${error.message}`);
      }

      throw error;
    }
  }
}
