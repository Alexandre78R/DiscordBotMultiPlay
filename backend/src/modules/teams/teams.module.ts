// backend/src/modules/teams/teams.module.ts
import { Module } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { TeamsService } from './teams.service';
@Module({
  providers: [
    TeamsService,
    PrismaService
  ],
  exports: [TeamsService],
})
export class TeamsModule {}