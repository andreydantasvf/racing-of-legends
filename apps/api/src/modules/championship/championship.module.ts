import { Module } from '@nestjs/common';
import { FriendshipModule } from '../friendship/friendship.module';
import { RiotAccountModule } from '../riot-account/riot-account.module';
import { ChampionshipMemberController } from './championship-member.controller';
import { ChampionshipMemberService } from './championship-member.service';
import { ChampionshipController } from './championship.controller';
import { ChampionshipService } from './championship.service';
import { ChampionshipMemberRepository } from './repositories/championship-member.repository';
import { ChampionshipRepository } from './repositories/championship.repository';
import { PrismaChampionshipMemberRepository } from './repositories/prisma-championship-member.repository';
import { PrismaChampionshipRepository } from './repositories/prisma-championship.repository';

@Module({
  imports: [FriendshipModule, RiotAccountModule],
  controllers: [ChampionshipController, ChampionshipMemberController],
  providers: [
    ChampionshipService,
    ChampionshipMemberService,
    { provide: ChampionshipRepository, useClass: PrismaChampionshipRepository },
    {
      provide: ChampionshipMemberRepository,
      useClass: PrismaChampionshipMemberRepository
    }
  ],
  exports: [ChampionshipService, ChampionshipMemberService]
})
export class ChampionshipModule {}
