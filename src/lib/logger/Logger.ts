import { ILogger, LogEntry, LogFormatter, LogLevel, LogOutput } from './types.js';
import { LoggerConfigManager } from './config.js';
import { DefaultLogFormatter } from './formatter.js';
import { ConsoleOutput, MultiOutput } from './output.js';

/**
 * Main Logger class with separated responsibilities
 */
export class Logger implements ILogger {
    private static formatter: LogFormatter = new DefaultLogFormatter();
    private static output: LogOutput = new ConsoleOutput();

    /**
     * Create a new Logger instance with a specific context.
     */
    constructor(private context: string) {
        LoggerConfigManager.Initialize();
    }

    /**
     * Set custom formatter for all logger instances
     */
    static SetFormatter(formatter: LogFormatter): void {
        this.formatter = formatter;
    }

    /**
     * Set custom output for all logger instances
     */
    static SetOutput(output: LogOutput): void {
        this.output = output;
    }

    /**
     * Add an additional output destination
     */
    static AddOutput(output: LogOutput): void {
        if (this.output instanceof MultiOutput) {
            (this.output as MultiOutput).AddOutput(output);
        } else {
            this.output = new MultiOutput([this.output, output]);
        }
    }

    /**
     * Configure which log levels are enabled globally
     */
    static SetLogLevels(levels: LogLevel[]): void {
        LoggerConfigManager.SetLogLevels(levels);
    }

    /**
     * Check if a specific log level is currently enabled
     */
    static IsLevelEnabled(level: LogLevel): boolean {
        return LoggerConfigManager.IsLevelEnabled(level);
    }

    // Instance methods
    log(message: unknown, ...optional_params: unknown[]): void {
        this.WriteInstance('log', message, optional_params);
    }

    error(message: unknown, trace?: unknown, context?: string): void {
        this.WriteInstance('error', message, [], trace, context);
    }

    warn(message: unknown, ...optional_params: unknown[]): void {
        this.WriteInstance('warn', message, optional_params);
    }

    debug(message: unknown, ...optional_params: unknown[]): void {
        this.WriteInstance('debug', message, optional_params);
    }

    verbose(message: unknown, ...optional_params: unknown[]): void {
        this.WriteInstance('verbose', message, optional_params);
    }

    info(message: unknown, ...optional_params: unknown[]): void {
        this.WriteInstance('info', message, optional_params);
    }

    success(message: unknown, ...optional_params: unknown[]): void {
        this.WriteInstance('success', message, optional_params);
    }

    private WriteInstance(
        level: LogLevel,
        message: unknown,
        optional_params: unknown[] = [],
        trace?: unknown,
        override_context?: string
    ): void {
        if (!Logger.IsLevelEnabled(level)) return;
        const entry: LogEntry = {
            level,
            message,
            context: override_context || this.context || 'Application',
            timestamp: Logger.formatter.FormatTimestamp(),
            optionalParams: optional_params.length ? optional_params : undefined,
            trace: level === 'error' ? trace : undefined,
        };

        const formatted =
            level === 'error' && (Logger.formatter as DefaultLogFormatter).FormatError
                ? (Logger.formatter as DefaultLogFormatter).FormatError(entry)
                : Logger.formatter.FormatMessage(entry);

        Logger.output.Write(formatted, level);
    }

    // Static methods for direct static usage
    static log(message: unknown, context: string, ...optional_params: unknown[]): void {
        if (!this.IsLevelEnabled('log')) return;
        this.WriteStatic('log', message, context, optional_params);
    }

    static warn(message: unknown, context: string, ...optional_params: unknown[]): void {
        if (!this.IsLevelEnabled('warn')) return;
        this.WriteStatic('warn', message, context, optional_params);
    }

    static debug(message: unknown, context: string, ...optional_params: unknown[]): void {
        if (!this.IsLevelEnabled('debug')) return;
        this.WriteStatic('debug', message, context, optional_params);
    }

    static verbose(message: unknown, context: string, ...optional_params: unknown[]): void {
        if (!this.IsLevelEnabled('verbose')) return;
        this.WriteStatic('verbose', message, context, optional_params);
    }

    static info(message: unknown, context: string, ...optional_params: unknown[]): void {
        if (!this.IsLevelEnabled('info')) return;
        this.WriteStatic('info', message, context, optional_params);
    }

    static success(message: unknown, context: string, ...optional_params: unknown[]): void {
        if (!this.IsLevelEnabled('success')) return;
        this.WriteStatic('success', message, context, optional_params);
    }

    static error(message: unknown, trace?: unknown, context?: string): void {
        if (!this.IsLevelEnabled('error')) return;

        const entry: LogEntry = {
            level: 'error',
            message,
            context: context || 'Application',
            timestamp: this.formatter.FormatTimestamp(),
            trace,
        };

        const formatted = (this.formatter as DefaultLogFormatter).FormatError
            ? (this.formatter as DefaultLogFormatter).FormatError(entry)
            : this.formatter.FormatMessage(entry);

        this.output.Write(formatted, 'error');
    }

    private static WriteStatic(
        level: LogLevel,
        message: unknown,
        context: string,
        optional_params: unknown[] = []
    ): void {
        const entry: LogEntry = {
            level,
            message,
            context,
            timestamp: this.formatter.FormatTimestamp(),
            optionalParams: optional_params.length ? optional_params : undefined,
        };
        const formatted = this.formatter.FormatMessage(entry);
        this.output.Write(formatted, level);
    }
}
