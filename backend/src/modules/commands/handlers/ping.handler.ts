import { Injectable } from '@nestjs/common';
import { CommandHandler } from './command-handler.interface';
import { ExecuteCommandDto } from '../dto/excute-command.dto';

@Injectable()
export class PingHandler implements CommandHandler {
  meta = {
    name: 'ping',
    description: 'Replies with Pong!',
  };

  async execute(dto: ExecuteCommandDto): Promise<string> {
    console.log(`Received ping command from user ${dto.userId} in guild ${dto.guildId}`);
    return 'Pong!';
  }
}