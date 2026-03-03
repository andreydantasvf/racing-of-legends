import { Global, Module } from '@nestjs/common';
import { HttpModule as AxiosHttpModule } from '@nestjs/axios';
import { HttpService } from './http.service';

@Global()
@Module({
  imports: [
    AxiosHttpModule.register({
      timeout: 10_000,
      maxRedirects: 3
    })
  ],
  providers: [HttpService],
  exports: [HttpService]
})
export class HttpModule {}
