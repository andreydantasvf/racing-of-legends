import { ApiProperty } from '@nestjs/swagger';

export class MatchParticipantResponseDto {
  @ApiProperty({ example: 'uuid-participant' })
  declare id: string;

  @ApiProperty({ example: 'abc123-puuid' })
  declare puuid: string;

  @ApiProperty({ example: 'Jinx' })
  declare championName: string;

  @ApiProperty({ example: 8 })
  declare kills: number;

  @ApiProperty({ example: 2 })
  declare deaths: number;

  @ApiProperty({ example: 12 })
  declare assists: number;

  @ApiProperty({ example: 180 })
  declare totalMinionsKilled: number;

  @ApiProperty({ example: 30 })
  declare neutralMinionsKilled: number;

  @ApiProperty({ example: true })
  declare win: boolean;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  declare createdAt: Date;
}
