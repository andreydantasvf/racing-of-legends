import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min
} from 'class-validator';
import { GameMode } from '../championship.constants';

export class UpdateChampionshipDto {
  @ApiPropertyOptional({
    example: 'Liga dos Amigos - Season 2',
    maxLength: 100
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  declare name?: string;

  @ApiPropertyOptional({ example: '2025-07-01T00:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  declare startDate?: string;

  @ApiPropertyOptional({ example: '2025-07-31T23:59:59.000Z' })
  @IsOptional()
  @IsDateString()
  declare endDate?: string;

  @ApiPropertyOptional({ enum: GameMode })
  @IsOptional()
  @IsEnum(GameMode)
  declare gameMode?: GameMode;

  @ApiPropertyOptional({ example: 3 })
  @IsOptional()
  @IsNumber()
  @Min(-10)
  @Max(10)
  declare killPoints?: number;

  @ApiPropertyOptional({ example: -1 })
  @IsOptional()
  @IsNumber()
  @Min(-10)
  @Max(10)
  declare deathPoints?: number;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsNumber()
  @Min(-10)
  @Max(10)
  declare assistPoints?: number;

  @ApiPropertyOptional({ example: 5 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(20)
  declare winPoints?: number;

  @ApiPropertyOptional({ example: -2 })
  @IsOptional()
  @IsNumber()
  @Min(-10)
  @Max(0)
  declare lossPoints?: number;

  @ApiPropertyOptional({ example: 0.5 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(5)
  declare csPerMinPoints?: number;
}
