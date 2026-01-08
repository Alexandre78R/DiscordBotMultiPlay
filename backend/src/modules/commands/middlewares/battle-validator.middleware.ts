import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import forbiddenNamesJson from '../../../../data/monsters_duplicate_names.json';

@Injectable()
export class BattleValidatorMiddleware {
  private forbiddenNames: Set<string> = new Set(
    forbiddenNamesJson.map((x) => x.name.toLowerCase())
  );

  constructor(private readonly prisma: PrismaService) {}

  /**
   * names : array of monster names to validate
   * t : translation function
   */
  async validateMonsters(names: string[], t: (key: string, vars?: any) => string) {
    for (const rawName of names) {
      const nameLower: string = rawName.toLowerCase();

      // ❌ Check forbidden
      if (this.forbiddenNames.has(nameLower)) {
        throw new BadRequestException(t('errors.monster_forbidden', { name: rawName }));
      }

      // 🔍 Check if monster exists in DB
      const monster = await this.prisma.monster.findFirst({ where: { name: rawName } });
      if (!monster) {
        throw new BadRequestException(t('errors.monster_not_found', { name: rawName }));
      }
    }
  }
}