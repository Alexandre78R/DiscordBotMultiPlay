import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class LoggerService {
  private readonly logger = new Logger('BotBackend');

  // Logs standard
  log(message: string) {
    this.logger.log(message);
  }

  // Logs de niveau warning
  warn(message: string) {
    this.logger.warn(message);
  }

  // Logs d'erreur
  error(message: string, trace?: string) {
    this.logger.error(message, trace);
  }

  // Logs de niveau debug
  debug(message: string) {
    this.logger.debug(message);
  }

  // Logs de niveau verbose
  verbose(message: string) {
    this.logger.verbose(message);
  }
}