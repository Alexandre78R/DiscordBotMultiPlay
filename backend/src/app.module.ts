import { Module } from '@nestjs/common';
import { CommandsModule } from './modules/commands/commands.module';
// import { UsersModule } from './modules/users/users.module';
// import { LogsModule } from './modules/logs/logs.module';

@Module({
  imports: [CommandsModule],
})
export class AppModule {}