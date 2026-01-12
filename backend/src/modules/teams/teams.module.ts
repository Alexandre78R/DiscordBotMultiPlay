import { Module } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { TeamsService } from './teams.service';
import { TeamsController } from './teams.controller';
import { FindTeamParserMiddleware } from './middlewares/findteam-parser.middleware';
@Module({
  providers: [
    TeamsService,
    PrismaService,
    FindTeamParserMiddleware
  ],
  exports: [TeamsService],
  controllers: [TeamsController],
})
export class TeamsModule {}