import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable
} from '@nestjs/common';
import { RiotAccountService } from '../riot-account.service';
import { RiotAccountResponseDto } from '../dto/riot-account-response.dto';

@Injectable()
export class RiotAccountGuard implements CanActivate {
  constructor(private readonly riotAccountService: RiotAccountService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<{
      session: {
        user: { id: string };
      };
      riotAccount?: RiotAccountResponseDto;
    }>();
    const userId = request.session?.user?.id;

    if (!userId) {
      throw new ForbiddenException('Authentication required');
    }

    const riotAccount =
      await this.riotAccountService.findVerifiedByUserId(userId);

    if (!riotAccount) {
      throw new ForbiddenException('A verified Riot account is required');
    }

    request.riotAccount = riotAccount;
    return true;
  }
}
