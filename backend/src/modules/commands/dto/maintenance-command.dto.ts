import { IsBoolean, IsString, IsOptional } from 'class-validator';

export class MaintenanceCommandDto {
  @IsString()
  name!: string;

  @IsBoolean()
  isActive!: boolean;

  @IsOptional()
  @IsString()
  authorRole?: string;
}