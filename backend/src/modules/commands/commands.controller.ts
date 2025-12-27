import { Controller, Get, Post, Body } from '@nestjs/common';
import { CommandsService, Command } from './commands.service';

@Controller('commands')
export class CommandsController {
  constructor(private readonly commandsService: CommandsService) {}

  @Get()
  getAll(): Command[] {
    return this.commandsService.findAll();
  }

  @Post()
  create(@Body() command: Command): Command {
    return this.commandsService.create(command);
  }
}