import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { HomecellStatus } from '../../common/enums/domain.enums';

export class UpdateHomecellDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsString()
  description?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  location?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  leaderName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  leaderPhone?: string;

  @IsOptional()
  @IsEnum(HomecellStatus)
  status?: HomecellStatus;
}

