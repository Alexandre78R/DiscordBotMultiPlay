import { Injectable } from "@nestjs/common";
import { CommandHandler } from "./command-handler.interface";

@Injectable()
export class HelpHandler implements CommandHandler {
  meta = { name: 'help', description: 'Show help' };

  async execute() {
    return 'Help message';
  }
}