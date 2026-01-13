import { Injectable } from '@nestjs/common';
import { CommandHandler } from './command-handler.interface';
import { ExecuteCommandDto } from '../dto/excute-command.dto';
import { ExecuteCommandResponseDto } from '../dto/execute-command-response.dto';
import { UsersService } from '../../users/users.service';

@Injectable()
export default class MyStatsHandler implements CommandHandler {
  meta = {
    name: 'mystats',
    description: 'commands.mystats.description',
    isActive: true,
    roleLevels: ['member'],
  };

  constructor(private usersService: UsersService) {}

  async execute(
    dto: ExecuteCommandDto, 
    t: (key: string, vars?: Record<string, any>) => string
  ): Promise<ExecuteCommandResponseDto> {
    console.log('Executing MyStatsHandler with DTO:', dto);
    const user = await this.usersService.findOrCreateUser(dto.userId, dto.authorInfo.tag);
    console.log("user", user)
    const period = dto.args[0] || 'all';
    const stats = await this.usersService.getUserStats(user.id, period);

    if (stats.totalBattles === 0) {
      return { message: t('users.no_stats'), type: 'info' };
    }

    const topList = stats.topOffenseMonsters
      .map((m, i) => `${i + 1}️⃣ **${m.name}** (${m.count})`)
      .join('\n') || t('common.no_data');

    const message = [
      `📊 **${t('commands.mystats.title', { user: user.tag })}**`,
      t('commands.mystats.stats', { 
        total: stats.totalBattles, 
        wins: stats.offenseWins, 
        winrate: stats.winrate.toFixed(1) 
      }),
      '',
      t('commands.mystats.top_leaders'),
      topList,
      `\n*${t(`commands.mystats.${period}`)}*`
    ].join('\n');

    return { message, type: 'success' };
  }
}
