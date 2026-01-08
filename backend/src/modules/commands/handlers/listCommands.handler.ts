import { Injectable } from '@nestjs/common';
import { CommandHandler, TranslateFn } from './command-handler.interface';
import { CommandsService } from '../commands.service';
import { CommandEntity } from '../entities/command.entity';
import { ExecuteCommandResponseDto } from '../dto/execute-command-response.dto';
import { ExecuteCommandDto } from '../dto/excute-command.dto';
import { isAdminRole, isModRole, isMemberRole } from '../../../common/auth/roles.util';

const prefix: string = process.env.COMMAND_PREFIX || '!';

@Injectable()
export class ListCommandsHandler implements CommandHandler {
  constructor(private readonly commandsService: CommandsService) {}

  meta = {
    name: 'commands',
    description: 'commands.list-commandes.description',
    isActive: true,
  };

  async execute(dto: ExecuteCommandDto, t: TranslateFn): Promise<ExecuteCommandResponseDto> {
    const userRoles = dto.authorInfo.roles?.map(r => r.name) ?? [];
    const commands = this.commandsService.findAll();

    const visible = commands.filter(cmd => {
      const levels = cmd.roleLevels;

      // pas de roleLevels = publique
      if (!levels || levels.length === 0) return true;

      // autorisation si au moins un role correspond
      return levels.some(level => {
        if (level === 'admin') return isAdminRole(userRoles);
        if (level === 'mod') return isModRole(userRoles);
        if (level === 'member') return isMemberRole(userRoles);
        return false;
      });
    });

    return {
      message:
        t('commands.list_title') +
        '\n' +
        visible.map(c => `${prefix}${c.name} - ${t(c.description)}`).join('\n'),
      type: 'info',
    };
  }
}