import { Injectable } from '@nestjs/common';
import { CommandHandler } from './command-handler.interface';
import { ExecuteCommandDto } from '../dto/excute-command.dto';
import { ExecuteCommandResponseDto } from '../dto/execute-command-response.dto';

@Injectable()
export class PingHandler implements CommandHandler {
  meta = {
    name: 'ping',
    description: 'Replies with Pong!',
  };

  async execute(dto : ExecuteCommandDto): Promise<ExecuteCommandResponseDto> {
    return {
      message: '🏓 Pong!',
      type: 'success',
    };
  }
}