import { Injectable } from '@nestjs/common';
import { appendFile, mkdir } from 'fs/promises';
import { join } from 'path';

export type LogLevel = 'INFO' | 'ERROR' | 'DEBUG';

@Injectable()
export class LoggerService {
  private readonly logsDir = join(process.cwd(), 'logs');
  private readonly appLogPath = join(this.logsDir, 'app.log');
  private readonly errorLogPath = join(this.logsDir, 'error.log');

  private isReady = false;

  async info(message: string, context?: string, meta?: Record<string, unknown>): Promise<void> {
    await this.write('INFO', message, context, meta);
  }

  async debug(message: string, context?: string, meta?: Record<string, unknown>): Promise<void> {
    await this.write('DEBUG', message, context, meta);
  }

  async error(message: string, context?: string, meta?: Record<string, unknown>): Promise<void> {
    await this.write('ERROR', message, context, meta);
  }

  private async write(
    level: LogLevel,
    message: string,
    context?: string,
    meta?: Record<string, unknown>,
  ): Promise<void> {
    try {
      if (!this.isReady) {
        await mkdir(this.logsDir, { recursive: true });
        this.isReady = true;
      }

      const payload = {
        timestamp: new Date().toISOString(),
        level,
        context: context ?? 'Application',
        message,
        ...(meta ? { meta } : {}),
      };

      const line = `${JSON.stringify(payload)}\n`;
      await appendFile(this.appLogPath, line, 'utf8');

      if (level === 'ERROR') {
        await appendFile(this.errorLogPath, line, 'utf8');
      }
    } catch {
      // Logging failures must never break request processing.
    }
  }
}

