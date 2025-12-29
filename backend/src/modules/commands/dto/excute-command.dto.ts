import { IsString, IsArray, IsOptional, ValidateNested, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class AuthorRoleDto {
  @IsString()
  id!: string;

  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  @IsString()
  hexColor?: string;

  @IsOptional()
  managed?: boolean;
}

export class AuthorInfoDto {
  @IsString()
  id!: string;

  @IsString()
  username!: string;

  @IsString()
  discriminator!: string;

  @IsString()
  tag!: string;

  @IsOptional()
  bot?: boolean;

  @IsOptional()
  avatarUrl?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AuthorRoleDto)
  roles!: AuthorRoleDto[];
}

export class ExecuteCommandDto {
  @IsString()
  name!: string;

  @IsArray()
  @IsString({ each: true })
  args!: string[];

  @IsString()
  userId!: string;

  @IsOptional()
  @IsString()
  guildId?: string;

  @ValidateNested()
  @Type(() => AuthorInfoDto)
  authorInfo!: AuthorInfoDto;

  @IsOptional()
  @IsString()
  lang?: 'fr' | 'en';
}