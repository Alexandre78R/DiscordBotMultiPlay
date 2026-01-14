import { Injectable, NotFoundException } from '@nestjs/common';
import { CommandHandler } from './command-handler.interface';
import { ExecuteCommandDto } from '../dto/excute-command.dto';
import { ExecuteCommandResponseDto } from '../../commands/dto/execute-command-response.dto';
import { MyContribService } from '../../users/mycontrib/mycontrib.service';
import { UsersService } from '../../users/users.service';
import { MyContribStatsDto } from '../../users/dto/mycontrib.dto';
import type { User as PrismaUser } from '@prisma/client';

@Injectable()
export default class UserContribHandler implements CommandHandler {
  meta = {
    name: 'usercontrib',
    description: 'commands.usercontrib.description',
    isActive: true,
    roleLevels: ['member', 'admin', 'mod'],
  };

  constructor(
    private readonly myContribService: MyContribService,
    private readonly usersService: UsersService
  ) {}

  async execute(
    dto: ExecuteCommandDto & { tag: string },
    t: (key: string, vars?: Record<string, any>) => string
  ): Promise<ExecuteCommandResponseDto> {

    const user: PrismaUser = await this.usersService.getUserByTagOrFail(dto.tag, dto.lang);
    const stats: MyContribStatsDto = await this.myContribService.getMyContrib(user.discordId, dto.lang);

    const startDate: Date = new Date();
    startDate.setMonth(startDate.getMonth() - 1);
    const formattedDate: string = startDate.toLocaleDateString(dto.lang || 'fr-FR');
    const winrate: number = Math.round((stats.stats.winrate || 0) * 10) / 10;

    let message: string = `📊 **${t('commands.mycontrib.title', { user: stats.user.tag })}**\n\n` +
      t('commands.mycontrib.since', {
        date: formattedDate,
        total: stats.stats.combats,
        winrate
      }) + `\n\n`;

    message += `🔥 **${t('commands.mycontrib.top_offenses')}**\n`;

    const bestOffenses = [...stats.offenses]
      .sort((a, b) => (b.type === 'victory' ? 1 : 0) - (a.type === 'victory' ? 1 : 0))
      .slice(0, 3);

    if (bestOffenses.length === 0) {
      message += `\n${t('common.no_data')}\n`;
    } else {
      bestOffenses.forEach((off, index) => {
        message += `${index + 1}. **${off.name}** (${off.type === 'victory' ? '✅' : '❌'})\n`;
      });
    }

    message += `\n💀 **${t('commands.mycontrib.top_defenses')}**\n`;

    const worstDefenses = [...stats.offenses]
      .sort((a, b) => (b.type === 'defeat' ? 1 : 0) - (a.type === 'defeat' ? 1 : 0))
      .slice(0, 3);

    if (worstDefenses.length === 0) {
      message += `\n${t('common.no_data')}\n`;
    } else {
      worstDefenses.forEach((off, index) => {
        message += `${index + 1}. **${off.name}** (${off.type === 'defeat' ? '❌' : '✅'})\n`;
      });
    }

    return {
      message,
      type: stats.offenses.length === 0 ? 'info' : 'success',
    };
  }
}