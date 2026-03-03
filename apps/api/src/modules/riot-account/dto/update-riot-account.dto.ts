import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class UpdateRiotAccountDto {
  @ApiProperty({ example: 'Faker', description: 'Updated Riot Games username' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(16)
  declare gameName: string;

  @ApiProperty({ example: 'KR1', description: 'Updated Riot Games tag line' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(5)
  declare tagLine: string;
}
