import { Module } from '@nestjs/common';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import { PrismaService } from './database/prisma.service';
import { auth } from './modules/auth/auth';

@Module({
  imports: [AuthModule.forRoot({ auth })],
  controllers: [],
  providers: [PrismaService]
})
export class AppModule {}
