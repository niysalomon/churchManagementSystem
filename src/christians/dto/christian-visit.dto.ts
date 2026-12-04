import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { VisitStatus, VisitType } from '../../common/enums/domain.enums';

export class CreateChristianVisitDto {
  @IsDateString()
  visitDate: string;

  @IsOptional()
  @IsEnum(VisitType)
  visitType?: VisitType;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  assignedVisitorName: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  assignedVisitorPhone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  location?: string;

  @IsString()
  @IsNotEmpty()
  purpose: string;
}

export class UpdateChristianVisitDto {
  @IsOptional()
  @IsEnum(VisitStatus)
  status?: VisitStatus;

  @IsOptional()
  @IsDateString()
  visitDate?: string;

  @IsOptional()
  @IsString()
  outcomeNotes?: string;
}

