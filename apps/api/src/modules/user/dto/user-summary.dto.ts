import { ApiProperty } from '@nestjs/swagger';

export class UserSummaryDto {
  @ApiProperty({ example: 'cm9abc123def456' })
  declare id: string;

  @ApiProperty({ example: 'John Doe' })
  declare name: string;

  @ApiProperty({
    example: 'https://cdn.discordapp.com/avatars/123/abc.png',
    nullable: true
  })
  declare image: string | null;
}
