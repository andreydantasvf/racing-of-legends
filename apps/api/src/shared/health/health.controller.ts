import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  ServiceUnavailableException
} from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { HealthService, type HealthStatus } from './health.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @AllowAnonymous()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verifica saúde da aplicação (DB + Redis)' })
  @ApiOkResponse({
    description: 'Todos os serviços operacionais',
    schema: {
      example: {
        status: 'ok',
        timestamp: '2025-03-04T12:00:00.000Z',
        services: { database: 'ok', redis: 'ok' }
      }
    }
  })
  async check(): Promise<HealthStatus> {
    const health = await this.healthService.check();

    if (health.status === 'error') {
      throw new ServiceUnavailableException(health);
    }

    return health;
  }
}
