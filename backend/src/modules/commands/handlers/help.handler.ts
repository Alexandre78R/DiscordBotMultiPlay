import { Injectable } from "@nestjs/common";
import { CommandHandler } from "./command-handler.interface";
import { ExecuteCommandResponseDto } from "../dto/execute-command-response.dto";
import { ExecuteCommandDto } from "../dto/excute-command.dto";


@Injectable()
export class HelpHandler implements CommandHandler {
  meta = { name: 'help', description: 'Show help' };

  async execute(dto: ExecuteCommandDto): Promise<ExecuteCommandResponseDto>{
    return {
      message: `
      📚 Available commands:
      • /help
      • /ping
      • /say
            `,
            type: 'info',
    };
  }
}