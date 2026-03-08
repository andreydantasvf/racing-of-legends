import { ApiProperty } from '@nestjs/swagger';
import type { FriendshipStatus } from '@repo/types';
import { UserSummaryDto } from '../../user/dto/user-summary.dto';

export class FriendshipResponseDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  declare id: string;

  @ApiProperty({ type: () => UserSummaryDto })
  declare requester: UserSummaryDto;

  @ApiProperty({ type: () => UserSummaryDto })
  declare addressee: UserSummaryDto;

  @ApiProperty({
    example: 'PENDING',
    enum: ['PENDING', 'ACCEPTED', 'REJECTED']
  })
  declare status: FriendshipStatus;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  declare createdAt: Date;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  declare updatedAt: Date;
}
