import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { BullModule } from '@nestjs/bullmq';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { LoggerModule } from 'nestjs-pino';
import { AuthModule as BetterAuthModule } from '@thallesp/nestjs-better-auth';
import { DatabaseModule } from './database/database.module';
import { HttpModule } from './shared/http/http.module';
import { RedisModule } from './shared/redis/redis.module';
import { RiotApiModule } from './shared/riot/riot-api.module';
import { RiotCacheModule } from './shared/riot-cache/riot-cache.module';
import { RiotQueueModule } from './shared/riot-queue/riot-queue.module';
import { HealthModule } from './shared/health/health.module';
import { auth } from './modules/auth/auth';
import { ChampionshipModule } from './modules/championship/championship.module';
import { FriendshipModule } from './modules/friendship/friendship.module';
import { MatchModule } from './modules/match/match.module';
import { RiotAccountModule } from './modules/riot-account/riot-account.module';
import { UserModule } from './modules/user/user.module';

@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        transport:
          process.env.NODE_ENV !== 'production'
            ? {
                target: 'pino-pretty',
                options: { colorize: true, singleLine: true }
              }
            : undefined,
        level: process.env.LOG_LEVEL ?? 'info'
      }
    }),
    DatabaseModule,
    HttpModule,
    RedisModule,
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST ?? 'localhost',
        port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
        password: process.env.REDIS_PASSWORD
      }
    }),
    RiotCacheModule,
    RiotQueueModule,
    RiotApiModule,
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([
      { name: 'short', ttl: 1000, limit: 5 },
      { name: 'medium', ttl: 60000, limit: 30 }
    ]),
    BetterAuthModule.forRoot({ auth }),
    HealthModule,
    UserModule,
    RiotAccountModule,
    FriendshipModule,
    ChampionshipModule,
    MatchModule
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard
    }
  ]
})
export class AppModule {}
