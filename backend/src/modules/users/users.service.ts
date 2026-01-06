// users.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { User as PrismaUser } from '../../../prisma/generated/prisma';
import { PaginatedUsers } from './paginated-users.type';
import { I18nService, Lang } from '../core/i18n/i18n.service';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly i18n: I18nService,
  ) {}

  private getT(lang: Lang) {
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
    const skip: number = this.calculateSkip(page, limit);
    const where: object = this.buildSearchFilter(search);

    const [users, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { id: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return this.buildPaginatedResponse(users, total, page, limit);
  }

  async getUserById(id: number): Promise<PrismaUser | null> {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  async getUserByIdOrFail(id: number, lang: Lang = 'en'): Promise<PrismaUser> {
    const user = await this.getUserById(id);

    if (!user) {
      const t: (key: string, vars?: Record<string, string | number>) => string = this.getT(lang);
      throw new NotFoundException(t('users.not_found', { id }));
    }

    return user;
  }

  async getUserByTag(tag: string): Promise<PrismaUser | null> {
    return this.prisma.user.findFirst({
      where: { tag },
    });
  }

  async getUserByTagOrFail(tag: string, lang: Lang = 'en'): Promise<PrismaUser> {
    const user = await this.getUserByTag(tag);

    if (!user) {
      const t: (key: string, vars?: Record<string, string | number>) => string = this.getT(lang);
      throw new NotFoundException(t('users.not_found_tag', { tag }));
    }

    return user;
  }

  async findOrCreateUser(
    discordId: string,
    discordTag: string,
  ): Promise<PrismaUser> {
    let user = await this.prisma.user.findUnique({
      where: { discordId },
    });

    if (!user) {
      user = await this.createUser(discordId, discordTag);
    }

    return user;
  }

  private async createUser(
    discordId: string,
    discordTag: string,
  ): Promise<PrismaUser> {
    return this.prisma.user.create({
      data: {
        discordId,
        tag: discordTag,
      },
    });
  }

  private calculateSkip(page: number, limit: number): number {
    return (page - 1) * limit;
  }

  private buildSearchFilter(search?: string): object {
    if (!search) {
      return {};
    }

    return {
      OR: [
        { tag: { contains: search } },
        { discordId: { contains: search } },
      ],
    };
  }
  private buildPaginatedResponse(
    users: PrismaUser[],
    total: number,
    page: number,
    limit: number,
  ): PaginatedUsers {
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
}