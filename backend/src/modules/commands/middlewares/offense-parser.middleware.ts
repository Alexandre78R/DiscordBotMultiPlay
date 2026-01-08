import { Injectable, BadRequestException } from '@nestjs/common';
import { ExecuteCommandDto } from '../dto/excute-command.dto';
import homunculusMapping from '../../../../data/homunculus_map.json';

export interface ParsedTeams {
  offense: string[];
  defense: string[];
  result: boolean;
}

@Injectable()
export class OffenseParserMiddleware {
  private homunculusMapping: Record<string, string> = homunculusMapping;

  /**
   * dto: ExecuteCommandDto
   * t: translation function
   */
  parse(dto: ExecuteCommandDto, t: (key: string, vars?: any) => string): ParsedTeams {
    const raw = dto.args.join(' ');

    // Split into offense, defense, result
    const parts: string[] = raw.split(/\s-\s/);
    if (parts.length !== 3) {
      throw new BadRequestException(t('errors.format_invalid'));
    }

    const offense: string[] = this.mapMonsters(this.splitRespectQuotes(parts[0].trim()));
    const defense: string[] = this.mapMonsters(this.splitRespectQuotes(parts[1].trim()));
    const resultRaw: string = parts[2].trim().toUpperCase();

    // Validate team size
    if (offense.length !== 3 || defense.length !== 3) {
      throw new BadRequestException(t('errors.team_size_invalid', { count: 3 }));
    }

    // Validate result
    if (!['W', 'WIN', '1', 'L', 'LOSS', '0'].includes(resultRaw)) {
      throw new BadRequestException(t('errors.parsing_result_invalid'));
    }

    const result: boolean = ['W', 'WIN', '1'].includes(resultRaw);
    return { offense, defense, result };
  }

  private mapMonsters(names: string[]): string[] {
    return names.map((name) => this.homunculusMapping[name] || name);
  }

  private splitRespectQuotes(input: string): string[] {
    const regex: RegExp = /[^\s"]+|"([^"]*)"/g;
    const matches: string[] = [];
    let match: RegExpExecArray | null;
    while ((match = regex.exec(input)) !== null) {
      if (match[1]) {
        matches.push(match[1]);
      } else {
        matches.push(match[0]);
      }
    }
    return matches;
  }
}