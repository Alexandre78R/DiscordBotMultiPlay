import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { User } from '../../../prisma/generated/prisma';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaClient) {}

  async findOrCreateUser(discordId: string, discordTag: string): Promise<User> {
    let user: User = await this.prisma.user.findUnique({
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

    return user;
  }
}