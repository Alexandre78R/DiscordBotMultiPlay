import { Injectable } from "@nestjs/common";
import { CommandHandler, TranslateFn } from "./command-handler.interface";
import { ExecuteCommandResponseDto } from "../dto/execute-command-response.dto";
import { ExecuteCommandDto } from "../dto/excute-command.dto";

@Injectable()
export class HelpHandler implements CommandHandler {
  meta = { name: 'help', description: 'Show help', isActive: true, roleLevels : ["member", "mod", "admin"] };

  async execute(dto: ExecuteCommandDto, t: TranslateFn): Promise<ExecuteCommandResponseDto> {
    return {
      message: t('help.message'),
      type: 'info',
    };
  }
}