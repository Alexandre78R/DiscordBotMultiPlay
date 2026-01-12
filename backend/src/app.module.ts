import { Module } from '@nestjs/common';
import { CommandsModule } from './modules/commands/commands.module';
import { UsersModule } from './modules/users/users.modules';
import { LogsModule } from './modules/logs/logs.module';
import { I18nModule } from './modules/core/i18n/i18n.module';
import { PrismaModule } from './common/prisma/prisma.module';
import { BattlesModule } from './modules/battles/battles.module';
import { TeamsModule } from './modules/teams/teams.module';

@Module({
  imports: [
    CommandsModule,
    UsersModule,
    LogsModule,
    I18nModule,
    PrismaModule, 
    BattlesModule,
    TeamsModule
  ],
})
export class AppModule {}