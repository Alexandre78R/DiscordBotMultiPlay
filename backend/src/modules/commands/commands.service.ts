import { Injectable, Inject } from '@nestjs/common';
import { ExecuteCommandDto } from './dto/excute-command.dto';
import { CommandEntity } from './entities/command.entity';
import { CommandHandler } from './handlers/command-handler.interface';
import { ExecuteCommandResponseDto } from './dto/execute-command-response.dto';

@Injectable()
export class CommandsService {
  private handlersMap = new Map<string, CommandHandler>();

  constructor(
    @Inject('COMMAND_HANDLERS') handlers: CommandHandler[],
  ) {
    handlers.forEach(h => this.handlersMap.set(h.meta.name, h));
  }

  findAll(): CommandEntity[] {
    const handlerCommands: CommandEntity[] = [...this.handlersMap.values()].map(h => h.meta);
    const builtInCommands: CommandEntity[] = [
      { name: 'commands', description: 'List all commands' },
    ];
    return [...handlerCommands, ...builtInCommands];
  }

  async execute(dto: ExecuteCommandDto): Promise<ExecuteCommandResponseDto> {
    if (dto.name === 'commands') {
      const commands: CommandEntity[] = this.findAll();

      return {
        message: commands.map(c => `• ${c.name} : ${c.description}`).join('\n'),
        type: 'info',
      };
    }

    const handler = this.handlersMap.get(dto.name);

    if (!handler) {
      return {
        message: 'Commande inconnue.',
        type: 'error',
      };
    }

    return handler.execute(dto);
  }

  create(command: CommandEntity) {
    return command;
  }
}