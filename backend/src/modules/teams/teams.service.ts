import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import type { 
     FindTeamResult,
     FormattedTeamResults,
     TeamResultType
} from './dto/find-team.dto';
import type { Team, Battle, User, Monster } from '@prisma/client';

@Injectable()
export class TeamsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAndFormatTeams(
    side: 'off' | 'def',
    monsters: string[],
    t: (key: string, vars?: any) => string
  ): Promise<FormattedTeamResults> {
    const results: { data: FindTeamResult[]; type: TeamResultType; message: string } = await this.findTeams(side, monsters);

    if (results.type === 'error') {
      return {
        hasResults: false,
        message: results.message,
        type: 'error',
        results: []
      };
    }

    if (results.type === 'warning') {
      return {
        hasResults: false,
        message: results.message,
        type: 'warning',
        results: []
      };
    }

    if (!results.data.length) {
      return {
        hasResults: false,
        message: t('commands.findteam.no_results'),
        type: 'info',
        results: []
      };
    }

    const sideText: string = t(`commands.findteam.${side === 'off' ? 'offense' : 'defense'}`);
    const uniqueMonsters: string[] = Array.from(new Set(monsters));
    const searchedMonsters: string = uniqueMonsters.join(', ');

    return {
      hasResults: true,
      message: this.formatResultsMessage(results.data, sideText, searchedMonsters, t),
      type: 'success',
      results: results.data,
      metadata: {
        side: sideText,
        searchedMonsters,
        totalResults: results.data.length
      }
    };
  }

  /**
   * Recherche les équipes dans la base de données
   */
  private async findTeams(
    side: 'off' | 'def',
    monsters: string[]
  ): Promise<{ data: FindTeamResult[]; type: TeamResultType; message: string }> {

    if (!monsters.length) {
      console.log('❌ [TeamsService] No monsters provided');
      return {
        data: [],
        type: 'error',
        message: 'No monsters provided'
      };
    }

    const uniqueMonsterNames: string[] = Array.from(new Set(monsters));

    const monsterRecords: Monster[] = await this.getMonsterRecords(uniqueMonsterNames);
    
    if (!monsterRecords.length) {
      console.log('❌ [TeamsService] No monsters found in database');
      return {
        data: [],
        type: 'error',
        message: `Monsters not found in database: ${uniqueMonsterNames.join(', ')}`
      };
    }

    const foundMonsterNames: string[] = monsterRecords.map(m => m.name);
    const notFoundMonsters: string[] = uniqueMonsterNames.filter(name => !foundMonsterNames.includes(name));
    
    if (notFoundMonsters.length > 0) {
      console.log('⚠️ [TeamsService] Some monsters not found:', notFoundMonsters);
      return {
        data: [],
        type: 'warning',
        message: `Some monsters were not found: ${notFoundMonsters.join(', ')}`
      };
    }

    const allMonsterIds: number[] = Array.from(new Set(monsterRecords.map(m => m.id)));
    const teams: Team[] = await this.getTeamsWithBattles(allMonsterIds);

    console.log('🔍 [TeamsService] Teams found with at least one monster:', teams.length);

    if (!teams.length) {
      console.log('⚠️ [TeamsService] No teams found with these monsters');
      return {
        data: [],
        type: 'warning',
        message: 'No teams found with these monsters'
      };
    }

    const validTeams: (Team & { lead: Monster; second: Monster; third: Monster; offenseBattles: (Battle & { user: User | null })[]; 
    defenseBattles: (Battle & { user: User | null })[]; })[] = this.filterValidTeams(teams);
    const results: FindTeamResult[] = this.transformTeamsToResults(validTeams, monsters, uniqueMonsterNames, side);
    
    if (!results.length) {
      return {
        data: [],
        type: 'info',
        message: 'No teams found matching your criteria'
      };
    }

    if (results.length > 0) {
      console.log('📊 [TeamsService] Results summary:', 
        results.map(r => `[${r.teamNames.join(', ')}] - ${r.matchesPlayed} matches, ${r.winrate}% WR`).join('\n')
      );
    }

    return {
      data: this.sortResults(results),
      type: 'success',
      message: 'Teams found successfully'
    };
  }

  private async getMonsterRecords(uniqueMonsterNames: string[]): Promise<Monster[]> {
    const monsterRecords: Monster[] = await this.prisma.monster.findMany({
      where: { name: { in: uniqueMonsterNames } },
    });
    
    return monsterRecords;
  }

  private async getTeamsWithBattles(monsterIds: number[]) {

    return await this.prisma.team.findMany({
      where: {
        OR: [
          { leadId: { in: monsterIds } },
          { secondId: { in: monsterIds } },
          { thirdId: { in: monsterIds } },
        ],
      },
      include: {
        lead: true,
        second: true,
        third: true,
        offenseBattles: { include: { user: true } },
        defenseBattles: { include: { user: true } },
      },
    });
  }

  private filterValidTeams(teams: any[]) {
    return teams.filter(
      (team): team is Team & { 
        lead: Monster; 
        second: Monster; 
        third: Monster; 
        offenseBattles: (Battle & { user: User | null })[];
        defenseBattles: (Battle & { user: User | null })[];
      } =>
        !!team.lead && !!team.second && !!team.third
    );
  }

  private transformTeamsToResults(
    validTeams: (Team & { 
      lead: Monster; 
      second: Monster; 
      third: Monster; 
      offenseBattles: (Battle & { user: User | null })[];
      defenseBattles: (Battle & { user: User | null })[];
    })[],
    monsters: string[],
    uniqueMonsterNames: string[],
    side: 'off' | 'def'
  ): FindTeamResult[] {
    const results: FindTeamResult[] = [];

    for (const team of validTeams) {
      const { lead, second, third, offenseBattles, defenseBattles } = team;

      if (!this.teamHasAllMonsters(lead, second, third, monsters, uniqueMonsterNames)) {
        continue;
      }
      const battles: (Battle & { user: User | null })[] = side === 'off' ? offenseBattles : defenseBattles;
      
      if (battles.length === 0) {
        console.log(`⏭️  [TeamsService] Team skipped (no matches): [${lead.name}, ${second.name}, ${third.name}]`);
        continue;
      }

      const stats: { matchesPlayed: number; winrate: number; topPlayers: string[] } = this.calculateTeamStats(battles);
    
      results.push({
        teamNames: [lead.name, second.name, third.name],
        ...stats
      });
    }

    return results;
  }

  private teamHasAllMonsters(
    lead: Monster,
    second: Monster,
    third: Monster,
    monsters: string[],
    uniqueMonsterNames: string[]
  ): boolean {
    const teamNames: string[] = [lead.name, second.name, third.name];
    
    const hasAllMonsters: boolean = uniqueMonsterNames.every(searchName => {
      const searchCount: number = monsters.filter(m => m === searchName).length;
      const teamCount: number = teamNames.filter(n => n === searchName).length;
      return teamCount >= searchCount;
    });
    
    return hasAllMonsters;
  }

  private calculateTeamStats(battles: (Battle & { user: User | null })[]) {
    const matchesPlayed: number = battles.length;
    const wins: number = battles.filter(b => b.result).length;
    const winrate: number = Math.round((wins / matchesPlayed) * 100);

    const playerCounts: Map<string, number> = new Map<string, number>();
    battles.forEach(b => {
      if (b.user?.discordId) {
        playerCounts.set(
          b.user.discordId, 
          (playerCounts.get(b.user.discordId) || 0) + 1
        );
      }
    });

    const topPlayers: string[] = Array.from(playerCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id]) => id);

    return {
      matchesPlayed,
      winrate,
      topPlayers
    };
  }

  private sortResults(results: FindTeamResult[]): FindTeamResult[] {
    return results.sort((a, b) => b.winrate - a.winrate || b.matchesPlayed - a.matchesPlayed);
  }

  private formatResultsMessage(
    results: FindTeamResult[],
    sideText: string,
    searchedMonsters: string,
    t: (key: string, vars?: any) => string
  ): string {
    let message: string = `**${t('commands.findteam.results_title', { side: sideText })}**\n`;
    message += `${t('commands.findteam.searched_monsters', { monsters: searchedMonsters })}\n\n`;

    results.forEach((result, index) => {
      const rank: number = index + 1;
      const { teamNames, matchesPlayed, winrate, topPlayers } = result;
      
      message += `**${rank}. ${teamNames.join(' • ')}**\n`;
      message += `   📊 ${t('commands.findteam.matches')}: ${matchesPlayed} | ${t('commands.findteam.winrate')}: ${winrate}%\n`;
      
      if (topPlayers.length > 0) {
        const playerList: string = topPlayers.map(id => `<@${id}>`).join(', ');
        message += `   👥 ${t('commands.findteam.top_players')}: ${playerList}\n`;
      }
      
      message += '\n';
    });

    return message;
  }
}