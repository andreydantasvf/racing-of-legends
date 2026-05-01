import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min
} from 'class-validator';
import { GameMode } from '../championship.constants';

export class CreateChampionshipDto {
  @ApiProperty({ example: 'Liga dos Amigos - Season 1', maxLength: 100 })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  declare name: string;

  @ApiProperty({ example: '2025-06-30T23:59:59.000Z' })
  @IsDateString()
  declare endDate: string;

  @ApiPropertyOptional({ enum: GameMode, default: GameMode.RANKED_SOLO_5x5 })
  @IsOptional()
  @IsEnum(GameMode)
  declare gameMode?: GameMode;

  @ApiPropertyOptional({ example: 3, minimum: -10, maximum: 10 })
  @IsOptional()
  @IsNumber()
  @Min(-10)
  @Max(10)
  declare killPoints?: number;

  @ApiPropertyOptional({ example: -1, minimum: -10, maximum: 10 })
  @IsOptional()
  @IsNumber()
  @Min(-10)
  @Max(10)
  declare deathPoints?: number;

  @ApiPropertyOptional({ example: 1, minimum: -10, maximum: 10 })
  @IsOptional()
  @IsNumber()
  @Min(-10)
  @Max(10)
  declare assistPoints?: number;

  @ApiPropertyOptional({ example: 5, minimum: 0, maximum: 20 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(20)
  declare winPoints?: number;

  @ApiPropertyOptional({ example: -2, minimum: -10, maximum: 0 })
  @IsOptional()
  @IsNumber()
  @Min(-10)
  @Max(0)
  declare lossPoints?: number;

  @ApiPropertyOptional({ example: 0.5, minimum: 0, maximum: 5 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(5)
  declare csPerMinPoints?: number;
}
