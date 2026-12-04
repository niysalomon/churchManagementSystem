import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { NoteCategory } from '../../common/enums/domain.enums';

export class CreateChristianNoteDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(180)
  title: string;

  @IsOptional()
  @IsEnum(NoteCategory)
  category?: NoteCategory;

  @IsString()
  @IsNotEmpty()
  content: string;
}

