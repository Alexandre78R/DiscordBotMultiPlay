import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsArray, ArrayNotEmpty, ArrayUnique } from 'class-validator';

export class CommandEntity {
  @IsString()
  @IsNotEmpty({ message: 'errors.command_name_required' })
  name!: string;

  @IsString()
  @IsNotEmpty({ message: 'errors.command_description_required' })
  description!: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean = true; // true = activée, false = maintenance
}