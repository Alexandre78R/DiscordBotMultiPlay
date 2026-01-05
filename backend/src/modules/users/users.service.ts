import { Injectable } from '@nestjs/common';
import { PrismaClient} from '@prisma/client';
import { I18nService, Lang } from '../core/i18n/i18n.service';
import { User as PrismaUser } from '../../../prisma/generated/prisma';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly i18n: I18nService,
  ) {}

  async getAllUsers(): Promise<PrismaUser[]> {
    return this.prisma.user.findMany();
  }

  async getUserById(id: number, lang: Lang = 'en'): Promise<PrismaUser> {
    const t: (key: string, vars?: Record<string, string | number>) => string = (key: string, vars?: Record<string, string | number>) =>
      this.i18n.t(key, lang, vars);

    const user: PrismaUser | null = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new Error(t('users.not_found', { id }));
    }

    return user;
  }

  async findOrCreateUser(discordId: string, discordTag: string, lang: Lang = 'en'): Promise<PrismaUser> {
    const t: (key: string, vars?: Record<string, string | number>) => string = (key: string, vars?: Record<string, string | number>) =>
      this.i18n.t(key, lang, vars);

    let user: PrismaUser | null = await this.prisma.user.findUnique({
      where: { discordId },
    });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          discordId,
          tag: discordTag,
        },
      });
    }

    if (!user) {
      throw new Error(t('users.creation_failed', { discordId }));
    }

    return user;
  }
}