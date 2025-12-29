import { Injectable, OnModuleInit } from '@nestjs/common';
import { ExecuteCommandDto } from './dto/excute-command.dto';
import { CommandHandler } from './handlers/command-handler.interface';
import { CommandEntity } from './entities/command.entity';
import { ExecuteCommandResponseDto } from './dto/execute-command-response.dto';
import * as path from 'path';
import * as fs from 'fs';
import { ModuleRef } from '@nestjs/core';

@Injectable()
export class CommandsService implements OnModuleInit {
  private handlersMap = new Map<string, CommandHandler>();
  private handlersClasses: any[] = [];

  constructor(private readonly moduleRef: ModuleRef) {}

  onModuleInit() {
    const handlersDir: string = path.join(__dirname, 'handlers');
    if (!fs.existsSync(handlersDir)) return;

    this.handlersClasses = fs.readdirSync(handlersDir)
      .filter(file => file.endsWith('.handler.ts') || file.endsWith('.handler.js'))
      .map(file => {
        const handlerModule = require(path.join(handlersDir, file));
        return handlerModule.default || Object.values(handlerModule)[0];
      });

    // Récupérer les instances via ModuleRef
    this.handlersClasses.forEach(cls => {
      const instance = this.moduleRef.get<CommandHandler>(cls, { strict: false });
      if (instance) this.handlersMap.set(instance.meta.name, instance);
    });
  }

  findAll(): CommandEntity[] {
    const handlerCommands: CommandEntity[] = [...this.handlersMap.values()].map(h => h.meta);
    const builtInCommands: CommandEntity[] = [
      { name: 'commands', description: 'List all commands' },
    ];
    return [...handlerCommands, ...builtInCommands];
  }

  async execute(dto: ExecuteCommandDto): Promise<ExecuteCommandResponseDto> {
    if (dto.name === 'commands') {
      const commands: CommandEntity[] = this.findAll();
      return {
        message: commands.map(c => `• ${c.name} : ${c.description}`).join('\n'),
        type: 'info',
      };
    }

    const handler = this.handlersMap.get(dto.name);
    if (!handler) {
      return {
        message: 'Commande inconnue.',
        type: 'error',
      };
    }

    return handler.execute(dto);
  }

  create(command: CommandEntity) {
    return command;
  }
}