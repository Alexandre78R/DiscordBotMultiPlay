// users.controller.ts
import {
  Controller,
  Get,
  Param,
  Query,
  ParseIntPipe,
  Post,
  Body,
  NotFoundException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { Lang } from '../core/i18n/i18n.service';
import { User as PrismaUser } from '../../../prisma/generated/prisma';
import { PaginatedUsers } from './paginated-users.type';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  getAll(): Promise<PrismaUser[]> {
    return this.usersService.getAllUsers();
  }

  @Get('paginated')
  getAllPaginated(
    @Query('page', ParseIntPipe) page = 1,
    @Query('limit', ParseIntPipe) limit = 20,
    @Query('search') search?: string,
  ): Promise<PaginatedUsers> {
    return this.usersService.getUsersPaginated(page, limit, search);
  }

  @Get(':id')
  async getById(
    @Param('id', ParseIntPipe) id: number,
    @Query('lang') lang: Lang = 'en',
  ): Promise<PrismaUser> {
    const user = await this.usersService.getUserByIdOrFail(id, lang);
    return user;
  }

  @Get('tag/:tag')
  async getByTag(
    @Param('tag') tag: string,
    @Query('lang') lang: Lang = 'en',
  ): Promise<PrismaUser> {
    const user = await this.usersService.getUserByTagOrFail(tag, lang);
    return user;
  }

  @Post('find-or-create')
  findOrCreate(
    @Body('discordId') discordId: string,
    @Body('discordTag') discordTag: string,
  ): Promise<PrismaUser> {
    return this.usersService.findOrCreateUser(discordId, discordTag);
  }
}