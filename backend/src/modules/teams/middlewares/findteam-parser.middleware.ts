import { Injectable, BadRequestException } from '@nestjs/common';
import homunculusMapping from '../../../../data/homunculus_map.json';

export interface FindTeamParseResult {
  side: 'off' | 'def';
  monsters: string[];
}

@Injectable()
export class FindTeamParserMiddleware {
  private homunculusMapping: Record<string, string> = homunculusMapping;

  /**
   * Parse la commande !findteam
   * Format attendu :
   * !findteam off - "Monster 1" "Monster 2" "Monster 3"
   */
  parse(args: string[], t: (key: string, vars?: any) => string): FindTeamParseResult {
    const raw: string = args.join(' ').trim();

    const match: RegExpMatchArray | null = raw.match(/^(off|def)\s*-\s*(.+)$/i);
    if (!match) {
      throw new BadRequestException(t('errors.format_invalid'));
    }

    const side: 'off' | 'def' = match[1].toLowerCase() as 'off' | 'def';
    const monstersStr: string = match[2].trim();

    const monstersRaw: string[] = this.splitRespectQuotes(monstersStr);

    if (!monstersRaw.length) {
      throw new BadRequestException(t('common.error'));
    }

    const monsters: string[] = this.mapMonsters(monstersRaw);

    return { side, monsters };
  }

  private mapMonsters(names: string[]): string[] {
    return names.map((name) => {
      const mapped: string = this.homunculusMapping[name] || name;
      if (this.homunculusMapping[name]) {
        console.warn(`⚠️ Monster "${name}" mapped to "${mapped}"`);
      }
      return mapped;
    });
  }
  private splitRespectQuotes(input: string): string[] {
    const regex: RegExp = /[^\s"]+|"([^"]*)"/g;
    const result: string[] = [];
    let match: RegExpExecArray | null;

    while ((match = regex.exec(input)) !== null) {
      if (match[1] !== undefined) {
        result.push(match[1]);
      } else {
        result.push(match[0]);
      }
    }

    return result;
  }
}