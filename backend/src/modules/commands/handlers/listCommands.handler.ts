import { Injectable } from '@nestjs/common';
import { CommandHandler } from './command-handler.interface';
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
  };

  async execute(dto: ExecuteCommandDto): Promise<ExecuteCommandResponseDto> {
    const commands: CommandEntity[] = this.commandsService.findAll();

    return {
      message: commands
        .map(c => `• ${c.name} : ${c.description}`)
        .join('\n'),
      type: 'info',
    };
  }
}