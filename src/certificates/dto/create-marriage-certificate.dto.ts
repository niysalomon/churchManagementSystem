import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateMarriageCertificateDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  spouseFullName: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  spousePhone?: string;

  @IsDateString()
  marriageDate: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  marriagePlace: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  officiatingMinister: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  witnessOneName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  witnessTwoName: string;
}

