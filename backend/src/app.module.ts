import { Module } from '@nestjs/common';
import { CommandsModule } from './modules/commands/commands.module';
import { UsersModule } from './modules/users/users.modules';
import { LogsModule } from './modules/logs/logs.module';

@Module({
  imports: [CommandsModule, UsersModule, LogsModule],
})
export class AppModule {}