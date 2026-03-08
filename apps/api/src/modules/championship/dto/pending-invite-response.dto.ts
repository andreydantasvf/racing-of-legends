import { ApiProperty } from '@nestjs/swagger';
import { ChampionshipResponseDto } from './championship-response.dto';

class InvitedByRiotAccountDto {
  @ApiProperty({ example: 'Faker' })
  declare gameName: string;

  @ApiProperty({ example: 'KR1' })
  declare tagLine: string;

  @ApiProperty({ example: 4567, nullable: true })
  declare profileIconId: number | null;
}

class InvitedByDto {
  @ApiProperty({ example: 'cm9abc123def456' })
  declare id: string;

  @ApiProperty({ example: 'Bruno Silva' })
  declare name: string;

  @ApiProperty({ example: 'https://...', nullable: true })
  declare image: string | null;

  @ApiProperty({ type: () => InvitedByRiotAccountDto, nullable: true })
  declare riotAccount: InvitedByRiotAccountDto | null;
}

export class PendingInviteResponseDto {
  @ApiProperty({ example: 'a1b2c3d4-member-uuid' })
  declare id: string;

  @ApiProperty({ example: 'PENDING' })
  declare inviteStatus: 'PENDING';

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  declare createdAt: Date;

  @ApiProperty({ type: () => ChampionshipResponseDto })
  declare championship: ChampionshipResponseDto;

  @ApiProperty({ type: () => InvitedByDto })
  declare invitedBy: InvitedByDto;
}
