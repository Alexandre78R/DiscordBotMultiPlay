import { Injectable, OnModuleInit } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import { ExecuteCommandDto } from './dto/excute-command.dto';
import { ExecuteCommandResponseDto } from './dto/execute-command-response.dto';
import { CommandHandler } from './handlers/command-handler.interface';
import { CommandEntity } from './entities/command.entity';
import * as path from 'path';
import * as fs from 'fs';
import { LoggerService } from '../../common/logger/logger.service';
import { I18nService, Lang } from '../core/i18n/i18n.service';

@Injectable()
export class CommandsService implements OnModuleInit {
  private handlersMap = new Map<string, CommandHandler>();
  private handlersClasses: any[] = [];
  private commandCounter = new Map<string, number>();

  constructor(
    private readonly moduleRef: ModuleRef,
    private readonly logger: LoggerService,
    private readonly i18n: I18nService,
  ) {}

  onModuleInit() {
    const handlersDir: string = path.join(__dirname, 'handlers');
    if (!fs.existsSync(handlersDir)) return;

    this.handlersClasses = fs
      .readdirSync(handlersDir)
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
    return [...this.handlersMap.values()].map(h => h.meta);
  }

  async execute(dto: ExecuteCommandDto): Promise<ExecuteCommandResponseDto> {
    const supportedLangs: Lang[] = ['fr', 'en'];

    let lang: Lang = 'en';

    const args: string[] = [...dto.args];

    // 🔹 Priorité 1 : dto.lang (slash command)
    if (dto.lang && supportedLangs.includes(dto.lang)) {
      lang = dto.lang;
    } 
    // 🔹 Priorité 2 : premier arg (prefix command)
    else if (args.length > 0 && supportedLangs.includes(args[0] as Lang)) {
      lang = args.shift() as Lang;
    }

    const t: (key: string, vars?: Record<string, string | number>) => string = (key: string, vars?: Record<string, string | number>) =>
      this.i18n.t(key, lang, vars);

    const handler: CommandHandler | undefined = this.handlersMap.get(dto.name);

    if (!handler) {
      return {
        message: t('errors.unknown_command'),
        type: 'error',
      };
    }

    this.commandCounter.set(dto.name, (this.commandCounter.get(dto.name) || 0) + 1);

    try {
      return await handler.execute(dto, t);
    } catch (err) {
      this.logger.error(`Error executing command "${dto.name}": ${JSON.stringify(err)}`);

      return {
        message: t('errors.execution_failed'),
        type: 'error',
      };
    }
  }

  getCommandStats() {
    return Array.from(this.commandCounter.entries()).map(([name, count]) => ({ name, count }));
  }
}