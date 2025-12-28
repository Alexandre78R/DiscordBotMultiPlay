import { ExecuteCommandDto } from '../dto/excute-command.dto';
import { CommandEntity } from '../entities/command.entity';

export interface CommandHandler {
  meta: CommandEntity;
  execute(dto: ExecuteCommandDto): Promise<string>;
}