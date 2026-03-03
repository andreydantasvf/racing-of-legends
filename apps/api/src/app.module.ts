import { Module } from '@nestjs/common';
import { AuthModule as BetterAuthModule } from '@thallesp/nestjs-better-auth';
import { DatabaseModule } from './database/database.module';
import { HttpModule } from './shared/http/http.module';
import { RiotApiModule } from './shared/riot/riot-api.module';
import { auth } from './modules/auth/auth';
import { RiotAccountModule } from './modules/riot-account/riot-account.module';
import { UserModule } from './modules/user/user.module';

@Module({
  imports: [
    DatabaseModule,
    HttpModule,
    RiotApiModule,
    BetterAuthModule.forRoot({ auth }),
    UserModule,
    RiotAccountModule
  ]
})
export class AppModule {}
