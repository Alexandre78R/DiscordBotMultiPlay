import { Injectable } from '@nestjs/common';
import { CommandHandler } from './command-handler.interface';
import { ExecuteCommandDto } from '../dto/excute-command.dto';
import {
  ExecuteCommandPaginatedResponseDto
} from '../../commands/dto/execute-command-response.dto';
import { UsersService } from '../../users/users.service';
import { UserStatsService } from '../../users/stats/user-stats.service';

@Injectable()
export default class MyStatsHandler implements CommandHandler {
  meta = {
    name: 'mystats',
    description: 'commands.mystats.description',
    isActive: true,
    roleLevels: ['member', 'admin', 'mod'],
  };

  constructor(
    private readonly usersService: UsersService,
    private readonly userStatsService: UserStatsService,
  ) {}

  async execute(
    dto: ExecuteCommandDto,
    t: (key: string, vars?: Record<string, any>) => string
  ): Promise<ExecuteCommandPaginatedResponseDto<any>> {
    console.log('Executing MyStatsHandler with DTO:', dto);
    
    const user = await this.usersService.findOrCreateUser(dto.userId, dto.authorInfo.tag);
    
    const page: number = 1;
    const limit: number = 9;
    
    const paginated = await this.userStatsService.getUserOffensesPaginated(user.id, page, limit);

    const stats = await this.userStatsService.getUserStats(user.id);

    const countTotal: number = stats.totalBattles;
    const countWin: number = stats.offenseWins;
    const countLose: number = countTotal - countWin;
    const winrateTotal: number = Math.round(countWin * 100 / countTotal * 10) / 10;

    const startDate: Date = new Date();
    startDate.setMonth(startDate.getMonth() - 1);
    const formattedDate: string = startDate.toLocaleDateString(dto.lang || 'fr-FR');

    const message: string = `📊 **${t('commands.mystats.title', { user: user.tag })}**\n\n` +
        t('commands.mystats.since', {
        date: formattedDate,
        total: countTotal,
        winrate: winrateTotal
        }) + 
        `\n\n${t('commands.mystats.stats', {
        total: countTotal,
        wins: countWin,
        winrate: winrateTotal,
        losses: countLose 
        })}` +
        `\n\n${t('commands.mystats.top_leaders')}`;

    const type: 'info' | 'success' = paginated.data.length === 0 ? 'info' : 'success';

    console.log({
      message,
      type,
      paginated, 
    })
    return {
      message,
      type,
      paginated,
    };
  }
}
