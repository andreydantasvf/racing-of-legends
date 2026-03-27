import { ApiProperty } from '@nestjs/swagger';
import type { ChampionshipStatus, GameMode } from '@repo/types';

export class ChampionshipResponseDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  declare id: string;

  @ApiProperty({ example: 'Liga dos Amigos - Season 1' })
  declare name: string;

  @ApiProperty({ example: 'cm9abc123def456' })
  declare ownerId: string;

  @ApiProperty({ example: '2025-06-01T00:00:00.000Z', nullable: true })
  declare startDate: Date | null;

  @ApiProperty({ example: '2025-06-30T23:59:59.000Z' })
  declare endDate: Date;

  @ApiProperty({ example: 'DRAFT', enum: ['DRAFT', 'ACTIVE', 'FINISHED'] })
  declare status: ChampionshipStatus;

  @ApiProperty({
    example: 'RANKED_SOLO_5x5',
    enum: ['RANKED_SOLO_5x5', 'RANKED_FLEX_5x5']
  })
  declare gameMode: GameMode;

  @ApiProperty({ example: 3 })
  declare killPoints: number;

  @ApiProperty({ example: -1 })
  declare deathPoints: number;

  @ApiProperty({ example: 1 })
  declare assistPoints: number;

  @ApiProperty({ example: 5 })
  declare winPoints: number;

  @ApiProperty({ example: -2 })
  declare lossPoints: number;

  @ApiProperty({ example: 0.5 })
  declare csPerMinPoints: number;

  @ApiProperty({
    example: 3,
    description: 'Número de membros com convite ACCEPTED'
  })
  declare memberCount: number;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  declare createdAt: Date;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  declare updatedAt: Date;
}
