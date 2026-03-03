import { Module } from '@nestjs/common';
import { PrismaRiotAccountRepository } from './repositories/prisma-riot-account.repository';
import { RiotAccountRepository } from './repositories/riot-account.repository';
import { RiotAccountController } from './riot-account.controller';
import { RiotAccountService } from './riot-account.service';

@Module({
  controllers: [RiotAccountController],
  providers: [
    RiotAccountService,
    { provide: RiotAccountRepository, useClass: PrismaRiotAccountRepository }
  ],
  exports: [RiotAccountService]
})
export class RiotAccountModule {}
