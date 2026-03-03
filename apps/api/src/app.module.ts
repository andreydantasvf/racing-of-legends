import { Module } from '@nestjs/common';
import { AuthModule as BetterAuthModule } from '@thallesp/nestjs-better-auth';
import { DatabaseModule } from './database/database.module';
import { HttpModule } from './shared/http/http.module';
import { auth } from './modules/auth/auth';
import { UserModule } from './modules/user/user.module';

@Module({
  imports: [
    DatabaseModule,
    HttpModule,
    BetterAuthModule.forRoot({ auth }),
    UserModule
  ]
})
export class AppModule {}
