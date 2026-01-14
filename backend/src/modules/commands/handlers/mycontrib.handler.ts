import { Injectable } from '@nestjs/common';
import { CommandHandler } from './command-handler.interface';
import { ExecuteCommandDto } from '../dto/excute-command.dto';
import { ExecuteCommandResponseDto } from '../../commands/dto/execute-command-response.dto';
import { MyContribService } from '../../users/mycontrib/mycontrib.service';
import { MyContribStatsDto } from '../../users/dto/mycontrib.dto';

@Injectable()
export default class MyContribHandler implements CommandHandler {
  meta = {
    name: 'mycontrib',
    description: 'commands.mycontrib.description',
    isActive: true,
    roleLevels: ['member', 'admin', 'mod'],
  };

  constructor(private readonly myContribService: MyContribService) {}

  async execute(
    dto: ExecuteCommandDto,
    t: (key: string, vars?: Record<string, any>) => string
  ): Promise<ExecuteCommandResponseDto> {

    // 1️⃣ Get stats
    const stats: MyContribStatsDto = await this.myContribService.getMyContrib(dto.userId, dto.lang);

    // 2️⃣ Build date/time
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 1);
    const formattedDate = startDate.toLocaleDateString(dto.lang || 'fr-FR');

    // 3️⃣ Prepare overall stats
    const winrate = Math.round((stats.stats.winrate || 0) * 10) / 10;

    let message = `📊 **${t('commands.mycontrib.title', { user: stats.user.tag })}**\n\n` +
      t('commands.mycontrib.since', {
        date: formattedDate,
        total: stats.stats.combats,
        winrate
      }) + `\n\n`;

    // --- Top Offences (meilleurs) ---
    message += `🔥 **${t('commands.mycontrib.top_offenses')}**\n`;

    const bestOffenses = [...stats.offenses]
      .sort((a, b) => {
        const aRate = a.type === 'victory' ? 1 : 0;
        const bRate = b.type === 'victory' ? 1 : 0;
        return bRate - aRate;
      })
      .slice(0, 3);

    if (bestOffenses.length === 0) {
      message += `\n${t('common.no_data')}\n`;
    } else {
      bestOffenses.forEach((off, index) => {
        message += `${index + 1}. **${off.name}** (${off.type === 'victory' ? '✅' : '❌'})\n`;
      });
    }

    // --- Top Pires Défenses (plus de défaites) ---
    message += `\n💀 **${t('commands.mycontrib.top_defenses')}**\n`;

    const worstDefenses = [...stats.offenses]
      .sort((a, b) => {
        const aRate = a.type === 'defeat' ? 1 : 0;
        const bRate = b.type === 'defeat' ? 1 : 0;
        return bRate - aRate;
      })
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