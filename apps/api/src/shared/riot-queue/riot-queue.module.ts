import { Global, Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { RiotQueueProcessor } from './riot-queue.processor';
import { RiotQueueService } from './riot-queue.service';
import { RiotRateLimiterService } from './riot-rate-limiter.service';

@Global()
@Module({
  imports: [BullModule.registerQueue({ name: 'riot-api' })],
  providers: [RiotQueueService, RiotQueueProcessor, RiotRateLimiterService],
  exports: [RiotQueueService]
})
export class RiotQueueModule {}
