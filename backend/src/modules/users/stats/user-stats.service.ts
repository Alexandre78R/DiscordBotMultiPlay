import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { Lang } from '../../core/i18n/i18n.service';
import { UserStats } from '../users.types';

@Injectable()
export class UserStatsService {
  constructor(private readonly prisma: PrismaClient) {}

  async getUserStats(userId: number): Promise<UserStats> {
    const oneMonthAgo: Date = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

    const where: object = { 
      userId,
      createdAt: { gte: oneMonthAgo }
    };

    const [totalBattles, offenseWins]: [number, number] = await Promise.all([
      this.prisma.battle.count({ where }),
      this.prisma.battle.count({ where: { ...where, result: true } }),
    ]);

    const battles = await this.prisma.battle.findMany({
      where,
      select: {
        result: true,
        offense: {
          select: {
            id: true,
            lead: { select: { name: true } },
            second: { select: { name: true } },
            third: { select: { name: true } }
          }
        }
      }
    });

    // Group par offense + stats
    const offenseMap: Map<number, { teamName: string, wins: number, losses: number }> = new Map<number, { teamName: string, wins: number, losses: number }>();
    
    for (const battle of battles) {
      const team = battle.offense;
      const teamName = [
        team.lead?.name || '?',
        team.second?.name || '?',
        team.third?.name || '?'
      ].join(' ');

      if (!offenseMap.has(team.id)) {
        offenseMap.set(team.id, { teamName, wins: 0, losses: 0 });
      }

      const stats: { teamName: string, wins: number, losses: number } = offenseMap.get(team.id)!;
      if (battle.result) stats.wins++;
      else stats.losses++;
    }

    const topOffenses: { teamName: string, wins: number, losses: number }[] = Array.from(offenseMap.values())
      .sort((a, b) => {
        const aRate = a.wins / (a.wins + a.losses || 1);
        const bRate = b.wins / (b.wins + a.losses || 1);
        return bRate - aRate || (b.wins + b.losses) - (a.wins + a.losses);
      });

    return {
      totalBattles,
      offenseWins,
      winrate: totalBattles ? (offenseWins / totalBattles) * 100 : 0,
      topOffenses,
    };
  }

  async getUserOffensesPaginated(userId: number, page: number = 1, limit: number = 9, lang: Lang = 'en'): Promise<{ data: any[], meta: any, renderLabels: { victories: string, defeats: string, combats: string } }> {
    const oneMonthAgo: Date = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    const where: object = { userId, createdAt: { gte: oneMonthAgo } };

    const uniqueOffenses = await this.prisma.battle.groupBy({
      by: ['offenseId'],
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { offenseId: 'asc' }
    });

    const offenseIds: number[] = uniqueOffenses.map(o => o.offenseId);

    const offensesWithStats: { id: number, teamName: string, wins: number, losses: number }[] = await Promise.all(
      offenseIds.map(async (offenseId: number) => {
        const team = await this.prisma.team.findUnique({
          where: { id: offenseId },
          include: { lead: true, second: true, third: true }
        });

        const [wins, losses] = await Promise.all([
          this.prisma.battle.count({
            where: { 
              offenseId, 
              userId, 
              result: true, 
              createdAt: { gte: oneMonthAgo } 
            }
          }),
          this.prisma.battle.count({
            where: { 
              offenseId, 
              userId, 
              result: false, 
              createdAt: { gte: oneMonthAgo } 
            }
          })
        ]);

        return {
          id: offenseId,
          teamName: [team?.lead?.name, team?.second?.name, team?.third?.name]
            .filter(Boolean).join(' ') || 'Inconnue',
          wins,
          losses
        };
      })
    );

    const totalUniqueOffenses: number = await this.prisma.battle.groupBy({
      by: ['offenseId'],
      where,
      _count: true
    }).then(result => result.length);

    return {
      data: offensesWithStats,
      meta: {
        page,
        limit,
        total: totalUniqueOffenses,
        totalPages: Math.ceil(totalUniqueOffenses / limit)
      }, 
      renderLabels: {
      victories: lang === 'fr' ? 'V' : 'W',
      defeats: lang === 'fr' ? 'D' : 'L', 
      combats: lang === 'fr' ? 'combats' : 'battles'
    }
    };
  }
}