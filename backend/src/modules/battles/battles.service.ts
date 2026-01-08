import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import forbiddenMonsters from '../../../data/monsters_duplicate_names.json';
import homunculusMap from '../../../data/homunculus_map.json';
import type { 
  Monster as PrismaMonster,
  Battle as PrismaBattle,
  Team as PrismaTeam,
  User as PrismaUser
} from '@prisma/client'

@Injectable()
export class BattlesService {
  private forbiddenNames = new Set(forbiddenMonsters.map(x => x.name.toLowerCase()));
  private homunculusMap: Record<string, string> = homunculusMap;
  private teamSize = 3;

  constructor(private readonly prisma: PrismaService) {}

  async createBattle(userDiscordId: string, offenseNames: string[], defenseNames: string[], result: boolean, t: (key: string, vars?: any) => string) {
    if (offenseNames.length !== this.teamSize || defenseNames.length !== this.teamSize) {
      throw new Error(t('errors.team_size_invalid', { count: this.teamSize }));
    }

    const user: PrismaUser | null = await this.prisma.user.findUnique({ where: { discordId: userDiscordId } });
    if (!user) throw new Error(t('users.not_found', { id: userDiscordId }));

    const offenseTeam: PrismaTeam = await this.getOrCreateTeam(offenseNames, t);
    const defenseTeam: PrismaTeam = await this.getOrCreateTeam(defenseNames, t);

    return this.prisma.battle.create({
      data: {
        result,
        userId: user.id,
        offenseId: offenseTeam.id,
        defenseId: defenseTeam.id,
      },
    }) as Promise<PrismaBattle>;
  }

  async getUserBattles(discordId: string) {
    return this.prisma.battle.findMany({
      where: {
        user: { discordId },
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        offense: true,
        defense: true,
      },
    });
  }

  private async getOrCreateTeam(names: string[], t: (key: string, vars?: any) => string) {
    const monsters: PrismaMonster[] = await this.resolveMonsters(names, t);
    const [lead, second, third] = monsters;

    const exact: PrismaTeam | null = await this.prisma.team.findFirst({
      where: { leadId: lead.id, secondId: second.id, thirdId: third.id },
    });
    if (exact) return exact;

    const sameLeadTeams: PrismaTeam[] = await this.prisma.team.findMany({ where: { leadId: lead.id } });
    const newIds: number[] = [second.id, third.id].sort();
    for (const team of sameLeadTeams) {
      const existingIds: number[] = [team.secondId!, team.thirdId!].sort();
      if (existingIds.length === newIds.length && existingIds.every((id, i) => id === newIds[i])) return team;
    }

    return this.prisma.team.create({ data: { leadId: lead.id, secondId: second.id, thirdId: third.id } }) as Promise<PrismaTeam>;
  }

  private async resolveMonsters(names: string[], t: (key: string, vars?: any) => string) {
    const monsters: PrismaMonster[] = [];

    for (const rawName of names) {
      let name: string = rawName.trim();
      const nameLower: string = name.toLowerCase();

      if (this.forbiddenNames.has(nameLower)) {
        throw new Error(t('errors.monster_forbidden', { name }));
      }

      if (this.homunculusMap[name]) {
        name = this.homunculusMap[name];
      }

      const monster: PrismaMonster | null = await this.prisma.monster.findFirst({ where: { name } });
      if (!monster) throw new Error(t('errors.monster_not_found', { name }));

      monsters.push(monster);
    }

    return monsters;
  }
}