import { applyDecorators, UseGuards } from '@nestjs/common';
import { RiotAccountGuard } from './riot-account.guard';

export function HasRiotAccount() {
  return applyDecorators(UseGuards(RiotAccountGuard));
}
