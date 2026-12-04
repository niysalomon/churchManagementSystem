import { IsEnum } from 'class-validator';
import { HomecellStatus } from '../../common/enums/domain.enums';

export class UpdateHomecellStatusDto {
  @IsEnum(HomecellStatus)
  status: HomecellStatus;
}

