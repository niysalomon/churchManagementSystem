import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import {
  PermissionRequestStatus,
  PermissionRequestType,
} from '../../common/enums/domain.enums';

export class CreateAttendanceGroupDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(180)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(1500)
  description?: string | null;

  @IsOptional()
  @IsUUID()
  representerId?: string;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID('4', { each: true })
  representerIds?: string[];

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateAttendanceGroupDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(180)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1500)
  description?: string | null;

  @IsOptional()
  @IsUUID()
  representerId?: string | null;

  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  representerIds?: string[];

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class AddGroupMembersDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID('4', { each: true })
  christianIds: string[];
}

export class CreateAttendanceEventDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  eventType?: string;

  @IsDateString()
  eventDate: string;

  @IsOptional()
  @IsString()
  @MaxLength(1500)
  notes?: string | null;
}

export class AttendanceRecordItemDto {
  @IsUUID()
  christianId: string;

  @IsBoolean()
  isPresent: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  remarks?: string | null;
}

export class SaveAttendanceRecordsDto {
  @IsOptional()
  @IsDateString()
  attendanceDate?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttendanceRecordItemDto)
  records: AttendanceRecordItemDto[];
}

export class CreatePermissionRequestDto {
  @IsUUID()
  groupId: string;

  @IsOptional()
  @IsUUID()
  eventId?: string | null;

  @IsEnum(PermissionRequestType)
  requestType: PermissionRequestType;

  @IsOptional()
  @IsDateString()
  requestDate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  expectedArrivalTime?: string | null;

  @IsString()
  @IsNotEmpty()
  @MaxLength(1500)
  reason: string;
}

export class ReviewPermissionRequestDto {
  @IsEnum(PermissionRequestStatus)
  status: PermissionRequestStatus;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  reviewNotes?: string | null;
}
