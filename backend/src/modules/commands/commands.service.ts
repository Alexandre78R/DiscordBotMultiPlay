import { Injectable, OnModuleInit } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import { ExecuteCommandDto } from './dto/excute-command.dto';
import { MaintenanceCommandDto } from './dto/maintenance-command.dto';
import { CommandHandler } from './handlers/command-handler.interface';
import { CommandEntity } from './entities/command.entity';
import { ExecuteCommandResponseDto } from './dto/execute-command-response.dto';
import * as path from 'path';
import * as fs from 'fs';
import { LoggerService } from '../../common/logger/logger.service';
import { I18nService, Lang } from '../core/i18n/i18n.service';
import { Roles } from '../../config/roles.config';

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

  private getT(lang: Lang = 'en') {
    return (key: string, vars?: Record<string, string | number>) =>
      this.i18n.t(key, lang, vars);
  }

  onModuleInit() {
    const handlersDir: string = path.join(__dirname, 'handlers');
    if (!fs.existsSync(handlersDir)) {
      this.logger.warn('Handlers directory not found');
      return;
    }

    this.handlersClasses = fs
      .readdirSync(handlersDir)
      .filter(f => f.endsWith('.handler.ts') || f.endsWith('.handler.js'))
      .map(f => {
        const mod = require(path.join(handlersDir, f));
        return mod.default || Object.values(mod)[0];
      });

    this.handlersClasses.forEach(cls => {
      const instance: CommandHandler = this.moduleRef.get(cls, { strict: false });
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

  async executeCommand(dto: ExecuteCommandDto): Promise<ExecuteCommandResponseDto> {
    // ✅ Gestion de la langue
    const lang: Lang = dto.lang ?? 'fr';
    const t: (key: string, vars?: Record<string, string | number>) => string = this.getT(lang);

    const status: { name: string; isActive: boolean } = this.getCommandStatus(dto.name);
    const isAdmin: boolean = this.checkIfUserIsAdmin(dto);

    if (!status.isActive && !isAdmin) {
      return { 
        message: t('commands.COMMAND_MAINTENANCE'), 
        type: 'error' 
      };
    }

    return await this.execute(dto, lang);
  }

  updateCommandMaintenance(dto: MaintenanceCommandDto, lang: Lang = 'en') {
    
    const t: (key: string, vars?: Record<string, string | number>) => string = this.getT(lang);

    const updated: CommandEntity | null = this.setCommandStatus(dto.name, dto.isActive);
    
    if (!updated) {
      return { 
        success: false, 
        message: t('errors.unknown_command') 
      };
    }

    return {
      success: true,
      message: t('commands.maintenance.updated', {
        command: updated.name,
        status: updated.isActive ? 'active' : 'inactive',
      }),
      command: updated,
    };
  }

  private checkIfUserIsAdmin(dto: ExecuteCommandDto): boolean {
    const userRoles: string[] = dto?.authorInfo?.roles.map(r => r.name) ?? [];
    return userRoles.some(r => Roles.admin.includes(r));
  }

  private async execute(
    dto: ExecuteCommandDto, 
    lang: Lang = 'fr'
  ): Promise<ExecuteCommandResponseDto> {
    const t: (key: string, vars?: Record<string, string | number>) => string = this.getT(lang);
    const handler: CommandHandler | undefined = this.handlersMap.get(dto.name);

    if (!handler) {
      return { message: t('errors.unknown_command'), type: 'error' };
    }

    this.commandCounter.set(dto.name, (this.commandCounter.get(dto.name) || 0) + 1);

    try {
      return await handler.execute(dto, t);
    } catch (err) {
      this.logger.error(
        `Error executing command "${dto.name}"`,
        err instanceof Error ? err.stack : JSON.stringify(err)
      );
      return { message: t('errors.execution_failed'), type: 'error' };
    }
  }

  setCommandStatus(name: string, isActive: boolean): CommandEntity | null {
    const handler: CommandHandler | undefined = this.handlersMap.get(name);
    if (!handler) return null;
    
    handler.meta.isActive = isActive;
    this.logger.log(`Command "${name}" ${isActive ? 'activated' : 'deactivated'}`);
    
    return handler.meta;
  }

  getCommandStatus(name: string) {
    const handler: CommandHandler | undefined = this.handlersMap.get(name);
    return { name, isActive: handler?.meta.isActive ?? true };
  }

  getCommandStats() {
    return [...this.commandCounter.entries()].map(([name, count]) => ({
      name,
      count,
      isActive: this.handlersMap.get(name)?.meta.isActive ?? true
    }));
  }
}