import { IsOptional, IsString, MaxLength } from 'class-validator';

export class ReissueCertificateDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  reason?: string;
}

