export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export type LogOutcome = 'success' | 'failure' | 'pending' | 'skipped' | 'retried' | (string & {});

export interface StructuredLogRecord {
  readonly timestamp: string;
  readonly app: string;
  readonly env: string;
  readonly level: LogLevel;
  readonly message: string;
  readonly correlationId?: string;
  readonly outcome?: LogOutcome;
  readonly context?: Record<string, unknown>;
}

/**
 * Thin swappable transport interface. v1 ships with `StdoutTransport` and
 * `InMemoryTransport` with zero vendor lock-in.
 */
export interface LogTransport {
  write(record: StructuredLogRecord): void | Promise<void>;
}

export interface StdoutTransportOptions {
  readonly writer?: ((line: string) => void) | undefined;
}

export class StdoutTransport implements LogTransport {
  private readonly writer: (line: string) => void;

  constructor(options: StdoutTransportOptions = {}) {
    this.writer =
      options.writer ??
      ((line: string) => {
        process.stdout.write(line);
      });
  }

  write(record: StructuredLogRecord): void {
    this.writer(`${JSON.stringify(record)}\n`);
  }
}

export class InMemoryTransport implements LogTransport {
  private readonly entries: StructuredLogRecord[] = [];

  get records(): readonly StructuredLogRecord[] {
    return this.entries;
  }

  write(record: StructuredLogRecord): void {
    this.entries.push(record);
  }

  clear(): void {
    this.entries.length = 0;
  }
}
