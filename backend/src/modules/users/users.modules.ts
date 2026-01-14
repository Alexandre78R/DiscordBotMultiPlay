import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { PrismaClient } from '@prisma/client';
import { UsersController } from './users.controller';
import { MyContribService } from './mycontrib/mycontrib.service';
import { UserStatsService } from './stats/user-stats.service';

@Module({
  controllers: [UsersController],
  providers: [
    UsersService,
    PrismaClient,
    MyContribService,
    UserStatsService
  ],
  exports: [
    UsersService,
    UserStatsService,
    MyContribService
  ],
})
export class UsersModule {}