import {
  Controller,
  Get,
  Param,
  Query,
  ParseIntPipe,
  Post,
  Body,
  NotFoundException,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { Lang } from '../core/i18n/i18n.service';
import { User as PrismaUser } from '@prisma/client';
import { PaginatedUsers } from './paginated-users.type';
import { AdminGuard } from '../../common/auth/guards/admin.guard';
import { ModGuard } from '../../common/auth/guards/mod.guard';
import { MemberGuard } from '../../common/auth/guards/member.guard';
import { UserStatsService } from './stats/user-stats.service';
import { MyContribService } from './mycontrib/mycontrib.service';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly userStatsService: UserStatsService,
    private readonly myContribService: MyContribService,
  ) {}

  @Get()
  @UseGuards(AdminGuard)
  getAll(): Promise<PrismaUser[]> {
    return this.usersService.getAllUsers();
  }

  @Get('paginated')
  @UseGuards(AdminGuard)
  getAllPaginated(
    @Query('page', ParseIntPipe) page = 1,
    @Query('limit', ParseIntPipe) limit = 20,
    @Query('search') search?: string,
  ): Promise<PaginatedUsers> {
    return this.usersService.getUsersPaginated(page, limit, search);
  }

  @Get(':id')
  @UseGuards(MemberGuard)
  async getById(
    @Param('id', ParseIntPipe) id: number,
    @Query('lang') lang: Lang = 'en',
  ): Promise<PrismaUser> {
    const user = await this.usersService.getUserByIdOrFail(id, lang);
    return user;
  }

  @Get('tag/:tag')
  @UseGuards(AdminGuard, ModGuard)
  async getByTag(
    @Param('tag') tag: string,
    @Query('lang') lang: Lang = 'en',
  ): Promise<PrismaUser> {
    const user = await this.usersService.getUserByTagOrFail(tag, lang);
    return user;
  }

  @Post('find-or-create')
  @UseGuards(MemberGuard)
  findOrCreate(
    @Body('discordId') discordId: string,
    @Body('discordTag') discordTag: string,
  ): Promise<PrismaUser> {
    return this.usersService.findOrCreateUser(discordId, discordTag);
  }


  //Get req /users/:discordId/stats (id  discordId)
  @Get(':discordId/stats')
  @UseGuards(MemberGuard)
  async getUserStats(@Param('discordId') discordId: string, @Query('lang') lang: Lang = 'en'): Promise<any> {
    const user = await this.usersService.getUserByDiscordIdOrFail(discordId, lang);
    return this.userStatsService.getUserStats(user.id);
  }

  // GET /users/:discordId/offenses/paginated?page=1&limit=9&lang=fr  (id  discordId)
  @Get(':discordId/offenses/paginated')
  @UseGuards(MemberGuard)
  async getUserOffensesPaginated(
    @Param('discordId') discordId: string,
    @Query('page') page = '1',
    @Query('limit') limit = '9',
    @Query('lang') lang: Lang = 'en',
  ): Promise<{ data: any[], meta: any, renderLabels: { victories: string, defeats: string, combats: string } }> {
    const user = await this.usersService.getUserByDiscordIdOrFail(discordId, lang);
    const userId = user.id;
    return this.userStatsService.getUserOffensesPaginated(userId, parseInt(page), parseInt(limit), lang);
  }

  // GET /users/mycontrib/:discordTag?lang=en|fr
  @Get('mycontrib/:discordTag')
  @UseGuards(MemberGuard)
  async getMyContrib(
    @Param('discordTag') discordTag?: string,
    @Query('lang') lang: Lang = 'en',
  ) {
    const targetId = discordTag ?? 'self';
    return this.myContribService.getMyContrib(targetId, lang);
  }

  // GET /users/usercontrib/:discordTag?lang=en|fr (is for double duplicate of mycontrib but with discordId instead of tag, for backward compatibility)
  @Get('usercontrib/:discordTag')
  @UseGuards(MemberGuard)
  async getUserContrib(
    @Param('discordTag') discordTag: string,
    @Query('lang') lang: Lang = 'en',
  ) {
    const user = await this.usersService.getUserByDiscordIdOrFail(discordTag, lang);
    return this.myContribService.getMyContrib(user.discordId, lang);
  }

}