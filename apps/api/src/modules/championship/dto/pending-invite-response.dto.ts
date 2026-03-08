import { ApiProperty } from '@nestjs/swagger';
import { ChampionshipResponseDto } from './championship-response.dto';

export class PendingInviteResponseDto {
  @ApiProperty({ example: 'a1b2c3d4-member-uuid' })
  declare id: string;

  @ApiProperty({ example: 'PENDING' })
  declare inviteStatus: 'PENDING';

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  declare createdAt: Date;

  @ApiProperty({ type: () => ChampionshipResponseDto })
  declare championship: ChampionshipResponseDto;
}
