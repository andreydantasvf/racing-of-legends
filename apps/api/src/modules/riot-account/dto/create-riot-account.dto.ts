import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { RiotPlatform } from '../../../shared/riot/riot-region.enum';

export class CreateRiotAccountDto {
  @ApiProperty({ example: 'Faker', description: 'Riot Games username' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(16)
  declare gameName: string;

  @ApiProperty({ example: 'KR1', description: 'Riot Games tag line' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(5)
  declare tagLine: string;

  @ApiProperty({
    enum: RiotPlatform,
    example: RiotPlatform.BR1,
    description: 'Game server platform'
  })
  @IsNotEmpty()
  @IsEnum(RiotPlatform)
  declare region: RiotPlatform;
}
