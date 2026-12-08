import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';
import {
  ChurchGroup,
  Gender,
  ProfileStatus,
  TimeHereOption,
  UserRole,
} from '../../common/enums/domain.enums';

export class CreateChristianDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  firstName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  lastName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  phoneNumber: string;

  @IsOptional()
  @Transform(({ value }) => (value === '' ? null : value))
  @IsEmail()
  @MaxLength(180)
  email?: string | null;

  @IsEnum(TimeHereOption)
  timeYouHaveBeenHere: TimeHereOption;

  @IsEnum(Gender)
  gender: Gender;

  @IsUUID()
  homecellId: string;

  @IsOptional()
  @Transform(({ value }) => (value === '' ? null : value))
  @IsString()
  @MaxLength(2000000)
  profilePictureUrl?: string | null;

  @IsOptional()
  @IsBoolean()
  isBaptized?: boolean;

  @IsOptional()
  @Transform(({ value }) => (value === '' ? null : value))
  @IsDateString()
  baptismDate?: string | null;

  @IsOptional()
  @Transform(({ value }) => (value === '' ? null : value))
  @IsString()
  @MaxLength(150)
  baptizedBy?: string | null;

  @IsOptional()
  @Transform(({ value }) => (value === '' ? null : value))
  @IsString()
  @MaxLength(150)
  baptismGodparent1?: string | null;

  @IsOptional()
  @Transform(({ value }) => (value === '' ? null : value))
  @IsString()
  @MaxLength(150)
  baptismGodparent2?: string | null;

  @IsOptional()
  @Transform(({ value }) => (value === '' ? null : value))
  @IsString()
  @MaxLength(150)
  baptismGodparent3?: string | null;

  @IsOptional()
  @IsBoolean()
  isConfirmed?: boolean;

  @IsOptional()
  @Transform(({ value }) => (value === '' ? null : value))
  @IsDateString()
  confirmationDate?: string | null;

  @IsOptional()
  @Transform(({ value }) => (value === '' ? null : value))
  @IsString()
  @MaxLength(150)
  confirmedBy?: string | null;

  @IsOptional()
  @Transform(({ value }) => (value === '' ? null : value))
  @IsString()
  @MaxLength(150)
  confirmationGodparent1?: string | null;

  @IsOptional()
  @Transform(({ value }) => (value === '' ? null : value))
  @IsString()
  @MaxLength(150)
  confirmationGodparent2?: string | null;

  @IsOptional()
  @Transform(({ value }) => (value === '' ? null : value))
  @IsString()
  @MaxLength(150)
  confirmationGodparent3?: string | null;

  @IsOptional()
  @IsBoolean()
  hasGroup?: boolean;

  @IsOptional()
  @Transform(({ value }) => (value === '' ? null : value))
  @IsEnum(ChurchGroup)
  churchGroup?: ChurchGroup | null;

  @IsOptional()
  @Transform(({ value }) => (value === '' ? null : value))
  @IsString()
  @MaxLength(150)
  otherGroupName?: string | null;

  @IsString()
  @MinLength(8)
  @MaxLength(100)
  password: string;

  @IsString()
  @MinLength(8)
  @MaxLength(100)
  confirmPassword: string;

  @IsOptional()
  @IsEnum(ProfileStatus)
  profileStatus?: ProfileStatus;

  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
