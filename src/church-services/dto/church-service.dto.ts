import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { ServiceStatus } from '../../common/enums/domain.enums';

export class ServiceTaskDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  taskName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  assignedTo: string;

  @IsOptional()
  @IsUUID()
  assignedChristianId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  startTime?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  endTime?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  notes?: string | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;
}

export class CreateChurchServiceDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @IsDateString()
  serviceDate: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  startTime: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  endTime: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  location: string;

  @IsOptional()
  @IsString()
  description?: string | null;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ServiceTaskDto)
  tasks?: ServiceTaskDto[];
}

export class UpdateChurchServiceDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsDateString()
  serviceDate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  startTime?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  endTime?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  location?: string;

  @IsOptional()
  @IsString()
  description?: string | null;

  @IsOptional()
  @IsEnum(ServiceStatus)
  status?: ServiceStatus;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ServiceTaskDto)
  tasks?: ServiceTaskDto[];
}

export class UpdateChurchServiceStatusDto {
  @IsEnum(ServiceStatus)
  status: ServiceStatus;
}

