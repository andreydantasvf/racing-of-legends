import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RiotAccountResponseDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  declare id: string;

  @ApiProperty({ example: 'Faker' })
  declare gameName: string;

  @ApiProperty({ example: 'KR1' })
  declare tagLine: string;

  @ApiPropertyOptional({ example: 'abc123-puuid-xyz', nullable: true })
  declare puuid: string | null;

  @ApiPropertyOptional({ example: 'summoner-id-123', nullable: true })
  declare summonerId: string | null;

  @ApiProperty({ example: 'br1' })
  declare region: string;

  @ApiPropertyOptional({ example: 4567, nullable: true })
  declare profileIconId: number | null;

  @ApiPropertyOptional({ example: 350, nullable: true })
  declare summonerLevel: number | null;

  @ApiProperty({ example: true })
  declare verified: boolean;

  @ApiPropertyOptional({
    example: 29,
    nullable: true,
    description: 'Profile icon ID the user must set to verify ownership'
  })
  declare verificationIconId: number | null;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  declare createdAt: Date;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  declare updatedAt: Date;
}
