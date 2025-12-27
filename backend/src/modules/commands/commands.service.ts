import { Injectable } from '@nestjs/common';

export interface Command {
  name: string;
  description: string;
}

@Injectable()
export class CommandsService {
  private commands: Command[] = [
    { name: 'ping', description: 'Replies with Pong!' },
  ];

  findAll(): Command[] {
    return this.commands;
  }

  create(command: Command): Command {
    const newCommand: Command = {
      name: command.name,
      description: command.description,
    };
    this.commands.push(newCommand);
    return newCommand;
  }
}