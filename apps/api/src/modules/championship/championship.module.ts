import { Module } from '@nestjs/common';
import { FriendshipModule } from '../friendship/friendship.module';
import { RiotAccountModule } from '../riot-account/riot-account.module';
import { MatchModule } from '../match/match.module';
import { ChampionshipMemberController } from './championship-member.controller';
import { ChampionshipMemberService } from './championship-member.service';
import { ChampionshipController } from './championship.controller';
import { ChampionshipService } from './championship.service';
import { ChampionshipScoreService } from './championship-score.service';
import { ChampionshipPollingService } from './championship-polling.service';
import { ChampionshipMemberRepository } from './repositories/championship-member.repository';
import { ChampionshipMatchScoreRepository } from './repositories/championship-match-score.repository';
import { ChampionshipRepository } from './repositories/championship.repository';
import { PrismaChampionshipMemberRepository } from './repositories/prisma-championship-member.repository';
import { PrismaChampionshipMatchScoreRepository } from './repositories/prisma-championship-match-score.repository';
import { PrismaChampionshipRepository } from './repositories/prisma-championship.repository';

@Module({
  imports: [FriendshipModule, RiotAccountModule, MatchModule],
  controllers: [ChampionshipController, ChampionshipMemberController],
  providers: [
    ChampionshipService,
    ChampionshipMemberService,
    ChampionshipScoreService,
    ChampionshipPollingService,
    { provide: ChampionshipRepository, useClass: PrismaChampionshipRepository },
    {
      provide: ChampionshipMemberRepository,
      useClass: PrismaChampionshipMemberRepository
    },
    {
      provide: ChampionshipMatchScoreRepository,
      useClass: PrismaChampionshipMatchScoreRepository
    }
  ],
  exports: [ChampionshipService, ChampionshipMemberService]
})
export class ChampionshipModule {}
