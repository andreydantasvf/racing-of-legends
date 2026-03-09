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
  Min,
  Validate,
  ValidatorConstraint,
  type ValidatorConstraintInterface,
  type ValidationArguments
} from 'class-validator';
import { GameMode } from '../championship.constants';

@ValidatorConstraint({ name: 'isAfterStartDate', async: false })
class IsAfterStartDateConstraint implements ValidatorConstraintInterface {
  validate(endDate: string, args: ValidationArguments): boolean {
    const obj = args.object as { startDate?: string };
    if (!obj.startDate || !endDate) return true;
    // Compare only the date part (YYYY-MM-DD) — same day is valid because
    // the service stores startDate at 00:00:00Z and endDate at 23:59:59Z
    return endDate.slice(0, 10) >= obj.startDate.slice(0, 10);
  }
  defaultMessage(): string {
    return 'endDate deve ser igual ou posterior a startDate';
  }
}

@ValidatorConstraint({ name: 'isFutureDate', async: false })
class IsFutureDateConstraint implements ValidatorConstraintInterface {
  validate(dateStr: string): boolean {
    if (!dateStr) return true;
    const dateOnly = dateStr.slice(0, 10);
    // Compare against today in Brazil timezone (UTC-3)
    const todayBrt = new Date(Date.now() - 3 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    return dateOnly >= todayBrt;
  }
  defaultMessage(): string {
    return 'A data deve ser maior ou igual ao dia atual';
  }
}

export class CreateChampionshipDto {
  @ApiProperty({ example: 'Liga dos Amigos - Season 1', maxLength: 100 })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  declare name: string;

  @ApiProperty({ example: '2025-06-01T00:00:00.000Z' })
  @IsDateString()
  @Validate(IsFutureDateConstraint)
  declare startDate: string;

  @ApiProperty({ example: '2025-06-30T23:59:59.000Z' })
  @IsDateString()
  @Validate(IsAfterStartDateConstraint)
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
