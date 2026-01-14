import { Module, Type } from '@nestjs/common';
import { CommandsController } from './commands.controller';
import { CommandsService } from './commands.service';
import * as fs from 'fs';
import * as path from 'path';
import { CommandHandler } from './handlers/command-handler.interface';
import { LoggerService } from '../../common/logger/logger.service';
import { UsersModule } from '../users/users.modules';
import { BattlesModule } from '../battles/battles.module';
import { OffenseParserMiddleware } from './middlewares/offense-parser.middleware';
import { BattleValidatorMiddleware } from './middlewares/battle-validator.middleware';
import { TeamsModule } from '../teams/teams.module';
import { FindTeamParserMiddleware } from '../teams/middlewares/findteam-parser.middleware';

const loadCommandHandlers: () => Type<CommandHandler>[] = (): Type<CommandHandler>[] => {
  const handlersDir: string = path.join(__dirname, 'handlers');
  if (!fs.existsSync(handlersDir)) return [];

  return fs.readdirSync(handlersDir)
    .filter(file => file.endsWith('.handler.ts') || file.endsWith('.handler.js'))
    .map(file => {
      const handlerModule = require(path.join(handlersDir, file));
      return handlerModule.default || Object.values(handlerModule)[0];
    });
}

const COMMAND_HANDLERS: Type<CommandHandler>[] = loadCommandHandlers();

@Module({
  imports: [
    UsersModule,
    BattlesModule,
    TeamsModule,
  ],
  controllers: [CommandsController],
  providers: [
    CommandsService,
    ...COMMAND_HANDLERS,
    LoggerService,
    OffenseParserMiddleware,
    BattleValidatorMiddleware, 
    FindTeamParserMiddleware,
  ],
  exports: [
    CommandsService,
    ...COMMAND_HANDLERS,
  ],
})
export class CommandsModule {}