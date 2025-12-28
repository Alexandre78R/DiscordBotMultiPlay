import { Injectable } from '@nestjs/common';
import { CommandHandler } from './command-handler.interface';
import { CommandsService } from '../commands.service';
import { CommandEntity } from '../entities/command.entity';

@Injectable()
export class ListCommandsHandler implements CommandHandler {
  constructor(private readonly commandsService: CommandsService) {}

  meta = {
    name: 'commands',
    description: 'List all commands',
  };

  async execute(): Promise<string> {
    const commands: CommandEntity[] = this.commandsService.findAll();

    return commands
      .map(c => `• ${c.name} : ${c.description}`)
      .join('\n');
  }
}