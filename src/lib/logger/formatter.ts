import { LogEntry, LogFormatter, LogLevel } from './types.js';
import { Colorize, FormatTimestamp, ToMessage } from './utils.js';
import { LoggerConfigManager } from './config.js';

/**
 * Default formatter for log messages with color support
 */
export class DefaultLogFormatter implements LogFormatter {
    private config = LoggerConfigManager.GetConfig();

    /**
     * Format log level with appropriate colors and consistent width
     */
    FormatLevel(level: LogLevel): string {
        const level_upper = level.toUpperCase() as
            | 'LOG'
            | 'WARN'
            | 'ERROR'
            | 'DEBUG'
            | 'VERBOSE'
            | 'INFO'
            | 'SUCCESS';

        switch (level_upper) {
            case 'LOG':
                return Colorize(this.config.useColors, 'blue', '[LOG]');
            case 'WARN':
                return Colorize(this.config.useColors, 'yellow', '[WARN]');
            case 'ERROR':
                return Colorize(this.config.useColors, 'red', '[ERROR]');
            case 'DEBUG':
                return Colorize(this.config.useColors, 'magenta', '[DEBUG]');
            case 'VERBOSE':
                return Colorize(this.config.useColors, 'dim', '[VERBOSE]');
            case 'INFO':
                return Colorize(this.config.useColors, 'cyan', '[INFO]');
            case 'SUCCESS':
                return Colorize(this.config.useColors, 'green', '[SUCCESS]');
            default:
                return `[${level_upper}]`;
        }
    }

    /**
     * Format context name with appropriate colors
     */
    FormatContext(context: string): string {
        const upper_ctx = context.toUpperCase();
        return Colorize(this.config.useColors, 'brightBrown', `[${upper_ctx}]`);
    }

    /**
     * Format timestamp
     */
    FormatTimestamp(): string {
        return FormatTimestamp();
    }

    /**
     * Format complete log message with proper alignment
     */
    FormatMessage(entry: LogEntry): string {
        const time = this.FormatTimestamp();
        const ctx_raw = entry.context || 'Application';
        const ctx = this.FormatContext(ctx_raw);
        const lvl = this.FormatLevel(entry.level);

        // Dynamic padding for alignment
        const level_text = entry.level.toUpperCase();
        const level_padding = ' '.repeat(Math.max(0, this.config.maxLevelLength - level_text.length));

        const context_text = (entry.context || 'Application').toUpperCase();
        const context_length = Math.max(this.config.maxContextLength, context_text.length);
        const context_padding = ' '.repeat(Math.max(0, context_length - context_text.length));

        const gray_time = Colorize(this.config.useColors, 'gray', time);

        let line: string;
        if (this.config.logOrder === 'context-first') {
            line = `${gray_time}  ${ctx}${context_padding} ${lvl}${level_padding} ${ToMessage(entry.message)}`;
        } else {
            line = `${gray_time} ${lvl}${level_padding} ${ctx}${context_padding} ${ToMessage(entry.message)}`;
        }

        if (entry.optionalParams && entry.optionalParams.length > 0) {
            const rest = entry.optionalParams.map(ToMessage).join(' ');
            line += ' ' + rest;
        }

        return line;
    }

    /**
     * Format error message with stack trace
     */
    FormatError(entry: LogEntry): string {
        const header = this.FormatMessage(entry);
        const stack =
            typeof entry.trace === 'string'
                ? entry.trace
                : entry.trace instanceof Error
                    ? entry.trace.stack || entry.trace.message
                    : typeof entry.trace === 'undefined'
                        ? ''
                        : ToMessage(entry.trace);

        if (stack) {
            return header + '\n' + Colorize(this.config.useColors, 'red', stack);
        }

        return header;
    }
}

/**
 * JSON formatter for structured logging
 */
export class JsonLogFormatter implements LogFormatter {
    FormatLevel(level: LogLevel): string {
        return level;
    }

    FormatContext(context: string): string {
        return context;
    }

    FormatTimestamp(): string {
        return new Date().toISOString();
    }

    FormatMessage(entry: LogEntry): string {
        const log_object = {
            timestamp: this.FormatTimestamp(),
            level: entry.level,
            context: entry.context || 'Application',
            message: ToMessage(entry.message),
            ...(entry.optionalParams && entry.optionalParams.length > 0
                ? { params: entry.optionalParams.map(ToMessage) }
                : {}),
            ...(entry.trace ? { trace: ToMessage(entry.trace) } : {}),
        };
        return JSON.stringify(log_object);
    }

    FormatError(entry: LogEntry): string {
        return this.FormatMessage(entry);
    }
}
