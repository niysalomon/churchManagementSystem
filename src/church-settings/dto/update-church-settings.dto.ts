import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateChurchSettingsDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  churchName?: string;

  @IsOptional()
  @IsString()
  churchLogoUrl?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  churchAddress?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  churchContactInfo?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  authorizedLeaderName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  authorizedLeaderPosition?: string;

  @IsOptional()
  @IsString()
  certificateFooterText?: string | null;

  @IsOptional()
  @IsBoolean()
  requireRegistrationApproval?: boolean;
}

