import {
  IsString,
  IsBoolean,
  IsArray,
  ArrayMinSize,
  ArrayMaxSize,
} from 'class-validator';

export class CreateBattleDto {
  @IsString()
  discordId!: string;

  @IsArray()
  @ArrayMinSize(3)
  @ArrayMaxSize(3)
  offense!: string[];

  @IsArray()
  @ArrayMinSize(3)
  @ArrayMaxSize(3)
  defense!: string[];

  @IsBoolean()
  result!: boolean;
}