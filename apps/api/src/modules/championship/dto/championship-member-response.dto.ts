import { ApiProperty } from '@nestjs/swagger';
import type { MemberRole, InviteStatus } from '@repo/types';
import { UserSummaryDto } from '../../user/dto/user-summary.dto';

class RiotAccountSummaryDto {
  @ApiProperty({ example: 'a1b2c3d4-uuid' })
  declare id: string;

  @ApiProperty({ example: 'Faker' })
  declare gameName: string;

  @ApiProperty({ example: 'KR1' })
  declare tagLine: string;

  @ApiProperty({ example: 'BR1' })
  declare region: string;

  @ApiProperty({ example: 4567, nullable: true })
  declare profileIconId: number | null;

  @ApiProperty({ example: 'abc123-puuid', nullable: true })
  declare puuid: string | null;
}

export class ChampionshipMemberResponseDto {
  @ApiProperty({ example: 'a1b2c3d4-member-uuid' })
  declare id: string;

  @ApiProperty({ example: 'cm9abc123def456' })
  declare userId: string;

  @ApiProperty({ example: 'MEMBER', enum: ['OWNER', 'MEMBER'] })
  declare role: MemberRole;

  @ApiProperty({
    example: 'ACCEPTED',
    enum: ['PENDING', 'ACCEPTED', 'DECLINED']
  })
  declare inviteStatus: InviteStatus;

  @ApiProperty({ example: 42.5 })
  declare totalPoints: number;

  @ApiProperty({ type: () => UserSummaryDto })
  declare user: UserSummaryDto;

  @ApiProperty({ type: () => RiotAccountSummaryDto, nullable: true })
  declare riotAccount: RiotAccountSummaryDto | null;

  @ApiProperty({
    example: '2025-06-01T12:00:00.000Z',
    nullable: true,
    description: 'Última vez que o polling buscou partidas para este membro'
  })
  declare lastPolledAt: Date | null;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  declare createdAt: Date;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  declare updatedAt: Date;
}
