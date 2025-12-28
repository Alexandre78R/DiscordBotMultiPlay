import { ExecuteCommandDto } from '../dto/excute-command.dto';
import { CommandEntity } from '../entities/command.entity';
import { ExecuteCommandResponseDto } from '../dto/execute-command-response.dto';

export interface CommandHandler {
  meta: CommandEntity;
  execute(dto: ExecuteCommandDto): Promise<ExecuteCommandResponseDto>;
}