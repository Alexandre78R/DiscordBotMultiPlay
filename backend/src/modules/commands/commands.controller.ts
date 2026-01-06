import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { CommandsService } from './commands.service';
import { ExecuteCommandDto } from './dto/excute-command.dto';
import { CommandEntity } from './entities/command.entity';
import { MaintenanceCommandDto } from './dto/maintenance-command.dto';
import { AdminGuard } from '../../common/auth/guards/admin.guard';

@Controller('commands')
export class CommandsController {
  constructor(private readonly service: CommandsService) {}

  @Get()
  getAll(): CommandEntity[] {
    return this.service.findAll();
  }

  @Post('execute')
  async execute(@Body() dto: ExecuteCommandDto) {
    return await this.service.executeCommand(dto);
  }

  @Post('maintenance')
  @UseGuards(AdminGuard)
  setMaintenance(@Body() dto: MaintenanceCommandDto, @Body('lang') lang: string) {
    return this.service.updateCommandMaintenance(dto, lang as any);
  }

  @Get('status/:name')
  getStatus(@Param('name') name: string) {
    return this.service.getCommandStatus(name);
  }

  @Get('stats')
  getStats() {
    return this.service.getCommandStats();
  }
}