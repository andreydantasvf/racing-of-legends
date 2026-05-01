import { Module } from '@nestjs/common';
import { PrismaRiotAccountRepository } from './repositories/prisma-riot-account.repository';
import { RiotAccountRepository } from './repositories/riot-account.repository';
import { RiotAccountController } from './riot-account.controller';
import { RiotAccountService } from './riot-account.service';
import { RiotAccountPollingService } from './riot-account-polling.service';

@Module({
  controllers: [RiotAccountController],
  providers: [
    RiotAccountService,
    RiotAccountPollingService,
    { provide: RiotAccountRepository, useClass: PrismaRiotAccountRepository }
  ],
  exports: [RiotAccountService]
})
export class RiotAccountModule {}
