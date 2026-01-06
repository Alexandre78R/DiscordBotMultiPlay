import { ExecuteCommandDto } from '../dto/excute-command.dto';
import { CommandEntity } from '../entities/command.entity';
import { ExecuteCommandResponseDto } from '../dto/execute-command-response.dto';

export type TranslateFn = (
  key: string,
  vars?: Record<string, string | number>
) => string;

export interface CommandHandler {
  meta: {
    name: string;
    description: string;
    isActive: boolean;
  };

  execute(
    dto: ExecuteCommandDto,
    t: TranslateFn,
  ): Promise<ExecuteCommandResponseDto>;
}