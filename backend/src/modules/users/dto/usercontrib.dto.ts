import { IsOptional, IsString } from 'class-validator';

export class UserContribDto {
  @IsOptional()
  @IsString()
  tag!: string

  @IsOptional()
  @IsString()
  lang?: 'en' | 'fr';
}