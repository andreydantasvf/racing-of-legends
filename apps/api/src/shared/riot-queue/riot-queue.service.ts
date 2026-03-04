import {
  BadGatewayException,
  Injectable,
  InternalServerErrorException,
  Logger,
  type OnModuleDestroy,
  type OnModuleInit,
  ServiceUnavailableException
} from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue, QueueEvents } from 'bullmq';
import type { RiotApiJobData, RiotApiJobResult } from './riot-queue.types';
import { RiotJobPriority } from './riot-queue.types';

@Injectable()
export class RiotQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RiotQueueService.name);
  private queueEvents!: QueueEvents;

  constructor(@InjectQueue('riot-api') private readonly queue: Queue) {}

  async onModuleInit() {
    this.queueEvents = new QueueEvents('riot-api', {
      connection: this.queue.opts.connection as Record<string, unknown>
    });
    await this.queueEvents.waitUntilReady();
    this.logger.log('RiotQueueService ready');
  }

  async onModuleDestroy() {
    await this.queueEvents?.close();
  }

  async enqueue<T = unknown>(
    data: RiotApiJobData,
    priority: RiotJobPriority = RiotJobPriority.CRITICAL
  ): Promise<RiotApiJobResult<T>> {
    const timeout = priority === RiotJobPriority.CRITICAL ? 30_000 : 60_000;

    const job = await this.queue.add('riot-request', data, {
      priority,
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
      removeOnComplete: true,
      removeOnFail: 100
    });

    try {
      const result = (await job.waitUntilFinished(
        this.queueEvents,
        timeout
      )) as RiotApiJobResult<T>;
      return result;
    } catch (error) {
      const message = String(error);

      if (message.includes('RIOT_429')) {
        throw new ServiceUnavailableException(
          'Riot API rate limit exceeded. Please try again later'
        );
      }

      if (
        message.includes('RIOT_HTTP:401') ||
        message.includes('RIOT_HTTP:403')
      ) {
        throw new InternalServerErrorException(
          'Riot API authentication failed'
        );
      }

      if (message.includes('RIOT_HTTP:5')) {
        throw new BadGatewayException('Riot API is currently unavailable');
      }

      if (message.includes('timed out')) {
        throw new ServiceUnavailableException(
          'Riot API request timed out. Please try again later'
        );
      }

      this.logger.error(`Queue job failed: ${message}`);
      throw new InternalServerErrorException(
        'Failed to process Riot API request'
      );
    }
  }
}
