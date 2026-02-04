import { LoggerConfig, LogLevel } from './types.js';

/**
 * Configuration manager for logger settings
 */
export class LoggerConfigManager {
    private static config: LoggerConfig;

    /**
     * Initialize logger configuration from environment variables
     */
    static Initialize(): LoggerConfig {
        if (this.config) return this.config;

        const levels = this.ParseLogLevels();
        const use_colors = this.ShouldUseColors();
        const order_env = (process.env.LOG_ORDER || '').toLowerCase();
        const log_order: 'level-first' | 'context-first' =
            order_env === 'context-first' ? 'context-first' : 'level-first';

        this.config = {
            levels,
            useColors: use_colors,
            maxContextLength: 20,
            maxLevelLength: 7,
            logOrder: log_order,
        };

        return this.config;
    }

    /**
     * Get current configuration
     */
    static GetConfig(): LoggerConfig {
        return this.config || this.Initialize();
    }

    /**
     * Update log levels configuration
     */
    static SetLogLevels(levels: LogLevel[]): void {
        this.config = {
            ...this.GetConfig(),
            levels: Array.from(new Set(levels)),
        };
    }

    /**
     * Check if a log level is enabled
     */
    static IsLevelEnabled(level: LogLevel): boolean {
        return this.GetConfig().levels.includes(level);
    }

    /**
     * Parse log levels from environment variables
     */
    private static ParseLogLevels(): LogLevel[] {
        const env = (process.env.LOG_LEVELS || '').trim();
        if (env) {
            const parts = env.split(',').map((s) => s.trim().toLowerCase()) as LogLevel[];
            return Array.from(new Set(parts)).filter(Boolean) as LogLevel[];
        }

        // Default levels depending on environment
        const is_prod = (process.env.NODE_ENV || '').toLowerCase() === 'production';
        return is_prod
            ? ['log', 'warn', 'error', 'info']
            : ['log', 'warn', 'error', 'debug', 'verbose', 'info', 'success'];
    }

    /**
     * Determine if colors should be used based on environment
     */
    private static ShouldUseColors(): boolean {
        const no_color = (process.env.NO_COLOR || '').toLowerCase() === 'true';
        const force_color = (process.env.FORCE_COLOR || '').length > 0;
        const is_tty = !!(process.stdout as NodeJS.WriteStream)?.isTTY;
        return !no_color && (force_color || is_tty);
    }
}
