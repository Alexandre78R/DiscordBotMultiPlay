import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient} from '@prisma/client';
import { I18nService, Lang } from '../core/i18n/i18n.service';
import { User as PrismaUser } from '../../../prisma/generated/prisma';
import { PaginatedUsers } from './paginated-users.type';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly i18n: I18nService,
  ) {}

  private getT(lang: Lang = 'en') {
    return (key: string, vars?: Record<string, string | number>) =>
      this.i18n.t(key, lang, vars);
  }

  async getAllUsers(): Promise<PrismaUser[]> {
    return this.prisma.user.findMany();
  }

  async getUsersPaginated(
    page = 1,
    limit = 20,
    search?: string,
  ): Promise<PaginatedUsers> {
    console.log("getUsersPaginated called with:", { page, limit, search });
    const skip: number = (page - 1) * limit;

    const where = search
      ? {
          OR: [
            { tag: { contains: search } },
            { discordId: { contains: search } },
          ],
        }
      : {};

    const [users, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { id: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    console.log("getUsersPaginated result:", { page, limit, search, total, returned: users.length });

    return {
      data: users,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getUserById(id: number, lang: Lang = 'en'): Promise<PrismaUser> {
    const t = this.getT(lang);

    const user: PrismaUser | null = await this.prisma.user.findUnique({
      where: { id },
    });

    console.log("user found:", user);

    if (!user) {
      console.warn(`User with ID ${id} not found`);
      throw new NotFoundException(t('users.not_found', { id }));
    }

    return user;
  }

  async getUserByTag(tag: string, lang: Lang = 'en'): Promise<PrismaUser> {
    const t = this.getT(lang);

    console.log(`trying to find user with tag: ${tag}`);
    console.log("translation function:", t);

    const user: PrismaUser | null = await this.prisma.user.findFirst({
      where: { tag },
    });

    if (!user) {
      throw new NotFoundException(t('users.not_found_tag', { tag }));
    }

    return user;
  }

  async findOrCreateUser(discordId: string, discordTag: string, lang: Lang = 'en'): Promise<PrismaUser> {
    const t = this.getT(lang);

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
      throw new NotFoundException(t('users.creation_failed', { discordId }));
    }

    return user;
  }
}