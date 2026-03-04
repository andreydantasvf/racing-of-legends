import { Module } from '@nestjs/common';
import { UserModule } from '../user/user.module';
import { FriendshipController } from './friendship.controller';
import { FriendshipService } from './friendship.service';
import { FriendshipRepository } from './repositories/friendship.repository';
import { PrismaFriendshipRepository } from './repositories/prisma-friendship.repository';

@Module({
  imports: [UserModule],
  controllers: [FriendshipController],
  providers: [
    FriendshipService,
    { provide: FriendshipRepository, useClass: PrismaFriendshipRepository }
  ],
  exports: [FriendshipService]
})
export class FriendshipModule {}
