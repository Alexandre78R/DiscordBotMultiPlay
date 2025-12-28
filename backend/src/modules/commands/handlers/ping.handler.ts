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
    // console.log("Executing ping command with DTO:", dto);
    // console.log("User ID:", dto.userId);
    // console.log("Guild ID:", dto.guildId);
    console.log("Author info:", dto?.authorInfo?.roles?.map(r => r.name).join(", "));
    // console.log(`Received ping command from user ${dto.userId} in guild ${dto.guildId}`);
    // console.log("totot reload");
    // console.log("sdsdm;sdsdsd")
    return 'pong!';
  }
}