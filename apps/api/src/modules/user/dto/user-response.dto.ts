import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({ example: 'cm9abc123def456' })
  declare id: string;

  @ApiProperty({ example: 'John Doe' })
  declare name: string;

  @ApiProperty({ example: 'john@example.com' })
  declare email: string;

  @ApiProperty({ example: true })
  declare emailVerified: boolean;

  @ApiProperty({
    example: 'https://cdn.discordapp.com/avatars/123/abc.png',
    nullable: true
  })
  declare image: string | null;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  declare createdAt: Date;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  declare updatedAt: Date;
}
