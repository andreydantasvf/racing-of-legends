import { Global, Module } from '@nestjs/common';
import { RiotCacheService } from './riot-cache.service';

@Global()
@Module({
  providers: [RiotCacheService],
  exports: [RiotCacheService]
})
export class RiotCacheModule {}
