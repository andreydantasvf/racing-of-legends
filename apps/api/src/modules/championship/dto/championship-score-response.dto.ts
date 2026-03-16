import { ApiProperty } from '@nestjs/swagger';

class ScoreBreakdownDto {
  @ApiProperty({ example: 24, description: 'kills × killPoints' })
  declare kills: number;

  @ApiProperty({ example: -3, description: 'deaths × deathPoints' })
  declare deaths: number;

  @ApiProperty({ example: 12, description: 'assists × assistPoints' })
  declare assists: number;

  @ApiProperty({ example: 5, description: 'winPoints se ganhou, 0 se perdeu' })
  declare win: number;

  @ApiProperty({
    example: -2,
    description: 'lossPoints se perdeu, 0 se ganhou'
  })
  declare loss: number;

  @ApiProperty({ example: 4.5, description: '(cs/min) × csPerMinPoints' })
  declare cs: number;
}

class ScoreMatchSummaryDto {
  @ApiProperty({ example: 'BR1_1234567890' })
  declare riotMatchId: string;

  @ApiProperty({ example: 'CLASSIC' })
  declare gameMode: string;

  @ApiProperty({ example: '2025-06-10T20:00:00.000Z' })
  declare gameStartTime: Date;

  @ApiProperty({ example: 1842, description: 'Duração em segundos' })
  declare gameDuration: number;
}

class ScoreParticipantDto {
  @ApiProperty({ example: 'Jinx' })
  declare championName: string;

  @ApiProperty({ example: 8 })
  declare kills: number;

  @ApiProperty({ example: 3 })
  declare deaths: number;

  @ApiProperty({ example: 12 })
  declare assists: number;

  @ApiProperty({ example: 178 })
  declare totalMinionsKilled: number;

  @ApiProperty({ example: 24 })
  declare neutralMinionsKilled: number;

  @ApiProperty({ example: true })
  declare win: boolean;

  @ApiProperty({
    example: false,
    description: 'true se a partida foi remake (gameEndedInEarlySurrender)'
  })
  declare remake: boolean;
}

export class ChampionshipScoreResponseDto {
  @ApiProperty({ example: 'a1b2c3d4-score-uuid' })
  declare id: string;

  @ApiProperty({ example: 42.5 })
  declare points: number;

  @ApiProperty({ type: () => ScoreBreakdownDto })
  declare breakdown: ScoreBreakdownDto;

  @ApiProperty({ type: () => ScoreMatchSummaryDto })
  declare match: ScoreMatchSummaryDto;

  @ApiProperty({ type: () => ScoreParticipantDto })
  declare participant: ScoreParticipantDto;

  @ApiProperty({ example: '2025-06-10T22:00:00.000Z' })
  declare createdAt: Date;
}
