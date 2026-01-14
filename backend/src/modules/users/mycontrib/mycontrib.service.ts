import { Injectable, NotFoundException } from '@nestjs/common';
import { UsersService } from '../users.service';
import { UserStatsService } from '../stats/user-stats.service';
import { PrismaClient } from '@prisma/client';
import { MyContribStatsDto, MyContribOffenseDto } from '../dto/mycontrib.dto';
import { Lang, I18nService } from '../../core/i18n/i18n.service';
import type { 
  User as PrismaUser, 
} from '@prisma/client';
import { UserStats } from '../users.types';

@Injectable()
export class MyContribService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly usersService: UsersService,
    private readonly userStatsService: UserStatsService,
    private readonly i18n: I18nService,
  ) {}

  private getT(lang: Lang) {
    return (key: string, vars?: Record<string, string | number>) =>
      this.i18n.t(key, lang, vars);
  }

  async getMyContrib(discordId: string, lang: Lang = 'en'): Promise<MyContribStatsDto> {
    const t: ReturnType<typeof this.getT> = this.getT(lang);

    const user: PrismaUser = await this.usersService.getUserByDiscordIdOrFail(discordId, lang);

    const userStats: UserStats = await this.userStatsService.getUserStats(user.id);

    const offenses = await this.userStatsService.getUserOffensesPaginated(user.id, 1, 9, lang);

    const statsDto = {
      victories: userStats.offenseWins,
      defeats: userStats.totalBattles - userStats.offenseWins,
      combats: userStats.totalBattles,
      winrate: userStats.winrate,
    };

    const offensesDto: MyContribOffenseDto[] = offenses.data.map(off => ({
      id: off.id,
      name: off.teamName,
      description: off.teamName,
      date: new Date(off.date),
      type: off.wins > off.losses ? 'victory' : 'defeat',
    }));

    return {
      user: {
        id: user.id,
        tag: user.tag,
      },
      stats: statsDto,
      offenses: offensesDto,
    };
  }

  async getContribByTagOrSelf(discordId: string, tag?: string, lang: Lang = 'en') {
    let targetDiscordId = discordId;

    if (tag) {
      const user: PrismaUser | null = await this.prisma.user.findFirst({ where: { tag } });
      if (!user) throw new NotFoundException(`User with tag ${tag} not found`);
      targetDiscordId = user.discordId;
    }
    return this.getMyContrib(targetDiscordId, lang);
  }
  
}