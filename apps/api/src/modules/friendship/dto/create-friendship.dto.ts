import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreateFriendshipDto {
  @ApiProperty({
    example: 'cm9abc123def456',
    description: 'ID do usuário a ser convidado'
  })
  @IsNotEmpty()
  @IsString()
  @IsUUID()
  declare addresseeId: string;
}
