import { Global, Logger, Module, type OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT } from './redis.constants';

@Global()
@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      useFactory: () => {
        const logger = new Logger('RedisModule');
        const redis = new Redis(
          process.env.REDIS_URL ?? 'redis://localhost:6379',
          {
            maxRetriesPerRequest: null,
            enableReadyCheck: false
          }
        );

        redis.on('connect', () => logger.log('Redis connected'));
        redis.on('error', err => logger.error('Redis error', err.message));

        return redis;
      }
    }
  ],
  exports: [REDIS_CLIENT]
})
export class RedisModule implements OnModuleDestroy {
  constructor() {}

  async onModuleDestroy() {
    // Connection cleanup is handled by NestJS DI container
  }
}
