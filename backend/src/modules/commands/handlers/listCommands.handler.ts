import { Injectable } from '@nestjs/common';
import { CommandHandler, TranslateFn } from './command-handler.interface';
import { CommandsService } from '../commands.service';
import { CommandEntity } from '../entities/command.entity';
import { ExecuteCommandResponseDto } from '../dto/execute-command-response.dto';
import { ExecuteCommandDto } from '../dto/excute-command.dto';

@Injectable()
export class ListCommandsHandler implements CommandHandler {
  constructor(private readonly commandsService: CommandsService) {}

  meta = {
    name: 'commands',
    description: 'List all commands',
    isActive: true,
  };

  async execute(dto: ExecuteCommandDto, t: TranslateFn): Promise<ExecuteCommandResponseDto> {
    const commands = this.commandsService.findAll();

    return {
      message:
        t('commands.list_title') +
        '\n' +
        commands.map(c => `• ${c.name}`).join('\n'),
      type: 'info',
    };
  }
}