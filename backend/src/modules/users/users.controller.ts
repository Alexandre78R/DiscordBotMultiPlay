import { Controller, Get, Param, Query, ParseIntPipe, Post, Body } from '@nestjs/common';
import { UsersService } from './users.service';
import { PrismaClient } from '@prisma/client';
import { User as PrismaUser } from '../../../prisma/generated/prisma';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // GET /users?lang=en
  @Get()
  async getAll(@Query('lang') lang: string = 'en'): Promise<PrismaUser[]> {
    return this.usersService.getAllUsers();
  }

  // GET /users/:id?lang=en
  @Get(':id')
  async getById(
    @Param('id', ParseIntPipe) id: number,
    @Query('lang') lang: string = 'en'
  ): Promise<PrismaUser> {
    return this.usersService.getUserById(id, lang as any);
  }

  // GET /users/tag/:tag?lang=en
  @Get('tag/:tag')
  async getByTag(
    @Param('tag') tag: string,
    @Query('lang') lang: string = 'en'
  ): Promise<PrismaUser> {
    console.log('lang in getByTag:', lang); 
    return this.usersService.getUserByTag(tag, lang as any);
  }

  // POST /users/find-or-create
  @Post('find-or-create')
  async findOrCreate(
    @Body('discordId') discordId: string,
    @Body('discordTag') discordTag: string,
    @Query('lang') lang: string = 'en',
  ): Promise<PrismaUser> {
    return this.usersService.findOrCreateUser(discordId, discordTag, lang as any);
  }
}