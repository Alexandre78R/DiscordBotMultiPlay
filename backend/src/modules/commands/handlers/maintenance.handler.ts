import { Injectable } from '@nestjs/common';
import { CommandHandler, TranslateFn } from './command-handler.interface';
import { ExecuteCommandDto } from '../dto/excute-command.dto';
import { ExecuteCommandResponseDto } from '../dto/execute-command-response.dto';
import { CommandsService } from '../commands.service';
import { Roles } from '../../../config/roles.config';

@Injectable()
export class MaintenanceHandler implements CommandHandler {
  meta = {
    name: 'maintenance',
    description: 'Activate or deactivate a command',
    isActive: true,
    roleLevels : ["admin"],
  };

  constructor(private readonly commandsService: CommandsService) {}

  async execute(dto: ExecuteCommandDto, t: TranslateFn): Promise<ExecuteCommandResponseDto> {
    const userRoles: string[] = dto.authorInfo?.roles.map(r => r.name) ?? [];

    const isAdmin: boolean = userRoles.some(r => Roles.admin.includes(r));
    if (!isAdmin) {
      return {
        message: t('commands.permission_denied'),
        type: 'error',
      };
    }

    const [commandName, status] = dto.args;

    if (!commandName || !status) {
      return {
        message: t('commands.maintenance.invalid_args'),
        type: 'error',
      };
    }

    const isActive: boolean = status.toLowerCase() === 'true';

    this.commandsService.setCommandStatus(commandName, isActive);

    return {
      message: t('commands.maintenance.updated', { command: commandName, status: isActive ? 'active' : 'inactive' }),
      type: 'success',
    };
  }
}