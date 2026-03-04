import { Module } from '@nestjs/common';
import { RiotApiModule } from '../../shared/riot/riot-api.module';
import { MatchService } from './match.service';
import { MatchRepository } from './repositories/match.repository';
import { PrismaMatchRepository } from './repositories/prisma-match.repository';

@Module({
  imports: [RiotApiModule],
  providers: [
    MatchService,
    { provide: MatchRepository, useClass: PrismaMatchRepository }
  ],
  exports: [MatchService]
})
export class MatchModule {}
