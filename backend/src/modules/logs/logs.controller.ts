import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { LogsService } from './logs.service';

@Controller('log')
export class LogsController {
  constructor(private readonly logsService: LogsService) {}

  @Get()
  async findAll() {
    return this.logsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.logsService.findOne(id);
  }

  @Post()
  async create(@Body() data: any) {
    return this.logsService.create(data);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() data: any) {
    return this.logsService.update(id, data);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.logsService.remove(id);
  }
}