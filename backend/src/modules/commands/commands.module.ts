import { Module } from '@nestjs/common';
import { CommandsController } from './commands.controller';
import { CommandsService } from './commands.service';

import { PingHandler } from './handlers/ping.handler';
import { HelpHandler } from './handlers/help.handler';

const handlers = [
  PingHandler,
  HelpHandler,
  CommandsService,
];

@Module({
  controllers: [CommandsController],
  providers: [
    ...handlers,
    {
      provide: 'COMMAND_HANDLERS',
      useFactory: (ping: PingHandler, help: HelpHandler) => [ping, help],
      inject: [PingHandler, HelpHandler],
    },
  ],
})
export class CommandsModule {}