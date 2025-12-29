import { Controller, Get, Post, Body } from '@nestjs/common';
import { CommandsService } from './commands.service';
import { ExecuteCommandDto } from './dto/excute-command.dto';
import { CommandEntity } from './entities/command.entity';

@Controller('commands')
export class CommandsController {
  constructor(private readonly service: CommandsService) {}

  @Get()
  getAll(): CommandEntity[] {
    return this.service.findAll();
  }

  // @Post()
  // create(@Body() command: CommandEntity) {
  //   return this.service.create(command);
  // }

  @Post('execute')
  execute(@Body() dto: ExecuteCommandDto) {
    return this.service.execute(dto);
  }
}