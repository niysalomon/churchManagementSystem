import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { HomecellStatus } from '../../common/enums/domain.enums';

export class CreateHomecellDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  location: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  leaderName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  leaderPhone: string;

  @IsOptional()
  @IsEnum(HomecellStatus)
  status?: HomecellStatus;
}

