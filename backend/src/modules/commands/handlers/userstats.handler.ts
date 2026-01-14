import { Injectable } from "@nestjs/common";
import { UsersService } from "../../users/users.service";
import { ExecuteCommandDto } from "../dto/excute-command.dto";
import { ExecuteCommandPaginatedResponseDto } from "../dto/execute-command-response.dto";
import { CommandHandler } from "./command-handler.interface";
import { UserStatsService } from "../../users/stats/user-stats.service";

@Injectable()
export default class UserStatsHandler implements CommandHandler {
  meta = {
    name: 'userstats',
    description: 'commands.userstats.description', 
    args: ['username'],
    isActive: true,
    roleLevels: ['member', 'admin', 'mod'],
  };

  constructor(
    private readonly usersService: UsersService,
    private readonly userStatsService: UserStatsService
  ) {}

  async execute(
    dto: ExecuteCommandDto,
    t: (key: string, vars?: Record<string, any>) => string
  ): Promise<ExecuteCommandPaginatedResponseDto<any>> {
    const targetUsername = dto.args?.[0];
    if (!targetUsername) {
      return {
        message: t('commands.userstats.no_username'),
        type: 'error',
        paginated: { data: [], meta: { page: 1, limit: 9, total: 0, totalPages: 1 } }
      };
    }

    const targetUser = await this.usersService.getUserByTag(targetUsername);
    if (!targetUser) {
      return {
        message: t('users.not_found_tag', { tag: targetUsername }),
        type: 'error',
        paginated: { data: [], meta: { page: 1, limit: 9, total: 0, totalPages: 1 } }
      };
    }

    const page: number = 1;
    const limit: number = 9;
    
    const paginated = await this.userStatsService.getUserOffensesPaginated(targetUser.id, page, limit);
    const stats = await this.userStatsService.getUserStats(targetUser.id);

    if (paginated.data.length === 0) {
      return {
        message: t('users.no_stats_user', { user: targetUsername }),
        type: 'info',
        paginated: { data: [], meta: { page: 1, limit: 9, total: 0, totalPages: 1 } }
      };
    }

    // ✅ MÊME LOGIQUE mystats
    const countTotal = stats.totalBattles;
    const countWin = stats.offenseWins;
    const countLose = countTotal - countWin;
    const winrateTotal = Math.round(countWin * 100 / countTotal * 10) / 10;

    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 1);
    const formattedDate = startDate.toLocaleDateString('fr-FR');

    const message = `📊 **${t('commands.userstats.title', { user: targetUser.tag })}**\n\n` +
      t('commands.mystats.since', {
        date: formattedDate,
        total: countTotal,
        winrate: winrateTotal
      }) +
      `\n\n${t('commands.mystats.stats', {
        total: countTotal,
        wins: countWin,
        losses: countLose,
        winrate: winrateTotal
      })}` +
      `\n\n${t('commands.mystats.top_leaders')}`;

    return {
      message,
      type: 'success',
      paginated,
    };
  }
}
