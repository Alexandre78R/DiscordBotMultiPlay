import { Injectable, OnModuleInit } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import { ExecuteCommandDto } from './dto/excute-command.dto';
import { ExecuteCommandResponseDto } from './dto/execute-command-response.dto';
import { CommandHandler } from './handlers/command-handler.interface';
import { CommandEntity } from './entities/command.entity';
import * as path from 'path';
import * as fs from 'fs';
import { LoggerService } from '../../common/logger/logger.service';

@Injectable()
export class CommandsService implements OnModuleInit {
  private handlersMap = new Map<string, CommandHandler>();
  private handlersClasses: any[] = [];
  private commandCounter = new Map<string, number>();

  constructor(
    private readonly moduleRef: ModuleRef,
    private readonly logger: LoggerService,
  ) {}

  onModuleInit() {
    const handlersDir = path.join(__dirname, 'handlers');
    if (!fs.existsSync(handlersDir)) return;

    this.handlersClasses = fs.readdirSync(handlersDir)
      .filter(file => file.endsWith('.handler.ts') || file.endsWith('.handler.js'))
      .map(file => {
        const handlerModule = require(path.join(handlersDir, file));
        return handlerModule.default || Object.values(handlerModule)[0];
      });

    this.handlersClasses.forEach(cls => {
      const instance = this.moduleRef.get<CommandHandler>(cls, { strict: false });
      if (instance) {
        this.handlersMap.set(instance.meta.name, instance);
        this.commandCounter.set(instance.meta.name, 0);
      }
    });

    this.logger.log(`Loaded ${this.handlersMap.size} command handlers`);
  }

  findAll(): CommandEntity[] {
    const handlerCommands: CommandEntity[] = [...this.handlersMap.values()].map(h => h.meta);
    const builtInCommands: CommandEntity[] = [{ name: 'commands', description: 'List all commands' }];
    return [...handlerCommands, ...builtInCommands];
  }

  async execute(dto: ExecuteCommandDto): Promise<ExecuteCommandResponseDto> {
    if (dto.name === 'commands') {
      const commands: CommandEntity[] = this.findAll();
      this.logger.log(`Executed built-in "commands" command by ${dto.userId}`);
      return {
        message: commands.map(c => `• ${c.name} : ${c.description}`).join('\n'),
        type: 'info',
      };
    }

    const handler = this.handlersMap.get(dto.name);

    if (!handler) {
      this.logger.warn(`Unknown command attempted: ${dto.name} by user ${dto.userId}`);
      return { message: 'Commande inconnue.', type: 'error' };
    }

    this.commandCounter.set(dto.name, (this.commandCounter.get(dto.name) || 0) + 1);


    // console.log("this.commandCounter.entries()", Array.from(this.commandCounter.entries()));

    try {
      this.logger.log(`Executing command "${dto.name}" by user ${dto.userId}`);
      const result = await handler.execute(dto);
      return result;
    } catch (err) {
      this.logger.error(`Error executing command "${dto.name}": ${JSON.stringify(err)}`);
      return { message: 'Erreur lors de l’exécution de la commande.', type: 'error' };
    }
  }

  getCommandStats() {
    return Array.from(this.commandCounter.entries()).map(([name, count]) => ({ name, count }));
  }
}