import { ApiProperty } from '@nestjs/swagger';
import { MatchParticipantResponseDto } from './match-participant-response.dto';

export class MatchResponseDto {
  @ApiProperty({ example: 'uuid-match' })
  declare id: string;

  @ApiProperty({ example: 'BR1_1234567890' })
  declare riotMatchId: string;

  @ApiProperty({ example: '2025-06-01T20:00:00.000Z' })
  declare gameStartTime: Date;

  @ApiProperty({ example: 1823, description: 'Duração em segundos' })
  declare gameDuration: number;

  @ApiProperty({ example: 'CLASSIC' })
  declare gameMode: string;

  @ApiProperty({ example: 420 })
  declare queueId: number;

  @ApiProperty({ example: 'BR1' })
  declare platformId: string;

  @ApiProperty({ type: [MatchParticipantResponseDto] })
  declare participants: MatchParticipantResponseDto[];

  @ApiProperty({ example: '2025-06-01T20:30:00.000Z' })
  declare createdAt: Date;
}
