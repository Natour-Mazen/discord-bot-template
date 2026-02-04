/**
 * Available log levels for the Logger
 */
export type LogLevel = 'log' | 'error' | 'warn' | 'debug' | 'verbose' | 'info' | 'success';

/**
 * Color keys available for log formatting
 */
export type ColorKey =
    | 'reset'
    | 'dim'
    | 'gray'
    | 'red'
    | 'yellow'
    | 'blue'
    | 'magenta'
    | 'green'
    | 'cyan'
    | 'brightBlue'
    | 'brightMagenta'
    | 'brightCyan'
    | 'brightGreen'
    | 'white'
    | 'brightRed'
    | 'brightYellow'
    | 'brightWhite'
    | 'brightGray'
    | 'brightBlack'
    | 'orange'
    | 'purple'
    | 'pink'
    | 'brightTeal'
    | 'lightGray'
    | 'brown'
    | 'brightBrown';

/**
 * Log entry representing a single log message
 */
export interface LogEntry {
    level: LogLevel;
    message: unknown;
    context?: string;
    timestamp: string;
    optionalParams?: unknown[];
    trace?: unknown;
}

/**
 * Logger configuration options
 */
export interface LoggerConfig {
    levels: LogLevel[];
    useColors: boolean;
    maxContextLength: number;
    maxLevelLength: number;
    logOrder?: 'level-first' | 'context-first';
}

/**
 * Interface for formatting log messages
 */
export interface LogFormatter {
    FormatLevel(level: LogLevel): string;
    FormatContext(context: string): string;
    FormatTimestamp(): string;
    FormatMessage(entry: LogEntry): string;
}

/**
 * Interface for outputting log messages
 */
export interface LogOutput {
    Write(message: string, level: LogLevel): void;
}

/**
 * Interface for the main logger
 */
export interface ILogger {
    log(message: unknown, ...optionalParams: unknown[]): void;
    error(message: unknown, trace?: unknown, context?: string): void;
    warn(message: unknown, ...optionalParams: unknown[]): void;
    debug(message: unknown, ...optionalParams: unknown[]): void;
    verbose(message: unknown, ...optionalParams: unknown[]): void;
    info(message: unknown, ...optionalParams: unknown[]): void;
    success(message: unknown, ...optionalParams: unknown[]): void;
}
