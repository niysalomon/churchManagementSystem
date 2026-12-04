import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { HomecellStatus } from '../../common/enums/domain.enums';

export class QueryHomecellsDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(HomecellStatus)
  status?: HomecellStatus;

  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  activeOnly?: boolean;
}

