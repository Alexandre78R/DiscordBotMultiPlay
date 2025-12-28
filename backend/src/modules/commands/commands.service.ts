import { Injectable, Inject } from '@nestjs/common';
import { ExecuteCommandDto } from './dto/excute-command.dto';
import { CommandEntity } from './entities/command.entity';
import { CommandHandler } from './handlers/command-handler.interface';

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

  async execute(dto: ExecuteCommandDto) {
    if (dto.name === 'commands') {
      const commands: CommandEntity[] = this.findAll();
      return {
        reply: commands.map(c => `• ${c.name} : ${c.description}`).join('\n'),
      };
    }

    const handler = this.handlersMap.get(dto.name);
    if (!handler) return { reply: 'Commande inconnue.' };

    return { reply: await handler.execute(dto) };
  }

  create(command: CommandEntity) {
    return command;
  }
}