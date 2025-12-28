import { Injectable } from '@nestjs/common';
import { ExecuteCommandDto } from './dto/excute-command.dto';
import { CommandEntity } from './entities/command.entity';

type CommandHandler = (dto: ExecuteCommandDto) => Promise<string>;

@Injectable()
export class CommandsService {
  private commands: CommandEntity[] = [
    { name: 'ping', description: 'Replies with Pong!' },
    { name: 'commands', description: 'List all commands' },
  ];

  private handlers: Record<string, CommandHandler> = {
    ping: async () => 'Pong!',

    commands: async () =>
      this.commands
        .map(c => `• ${c.name} : ${c.description}`)
        .join('\n'),
  };

  findAll(): CommandEntity[] {
    return this.commands;
  }

  async execute(dto: ExecuteCommandDto) {
    const handler: CommandHandler = this.handlers[dto.name];

    if (!handler) {
      return { reply: 'Commande inconnue.' };
    }

    const reply: string = await handler(dto);

    return { reply };
  }

  create(command: CommandEntity) {
    this.commands.push(command);
    return command;
  }
}