import { Injectable } from '@nestjs/common';
import { CommandHandler, TranslateFn } from './command-handler.interface';
import { ExecuteCommandDto } from '../dto/excute-command.dto';
import { ExecuteCommandResponseDto } from '../dto/execute-command-response.dto';

@Injectable()
export class PingHandler implements CommandHandler {
  meta = {
    name: 'ping',
    description: 'commands.ping.description',
    isActive: true,
    roleLevels : ["member", "mod", "admin"]
  };

  async execute(dto: ExecuteCommandDto, t: TranslateFn): Promise<ExecuteCommandResponseDto> {
    return {
      message: t('ping.reply'),
      type: 'success',
    };
  }
}