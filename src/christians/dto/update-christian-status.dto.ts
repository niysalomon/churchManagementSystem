import { IsEnum } from 'class-validator';
import { ProfileStatus } from '../../common/enums/domain.enums';

export class UpdateChristianStatusDto {
  @IsEnum(ProfileStatus)
  profileStatus: ProfileStatus;
}

