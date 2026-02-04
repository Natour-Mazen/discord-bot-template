import { ColorKey } from './types.js';

/**
 * ANSI color codes for terminal output
 */
export const COLORS: Record<ColorKey, string> = {
    reset: '\u001b[0m',
    dim: '\u001b[2m',
    gray: '\u001b[90m',
    red: '\u001b[31m',
    yellow: '\u001b[33m',
    blue: '\u001b[34m',
    magenta: '\u001b[35m',
    green: '\u001b[32m',
    cyan: '\u001b[36m',
    brightBlue: '\u001b[94m',
    brightMagenta: '\u001b[95m',
    brightCyan: '\u001b[96m',
    brightGreen: '\u001b[92m',
    white: '\u001b[37m',
    brightRed: '\u001b[91m',
    brightYellow: '\u001b[93m',
    brightWhite: '\u001b[97m',
    brightGray: '\u001b[37;1m',
    brightBlack: '\u001b[37;1m',
    orange: '\u001b[38;2;255;165;0m',
    pink: '\u001b[38;2;255;192;203m',
    purple: '\u001b[38;2;128;0;128m',
    brown: '\u001b[38;2;165;42;42m',
    brightBrown: '\u001b[38;2;210;105;30m',
    lightGray: '\u001b[90m',
    brightTeal: '\u001b[38;2;64;224;208m',
};

/**
 * Apply color to text if colors are enabled
 */
export function Colorize(enabled: boolean, color: ColorKey, text: string): string {
    if (!enabled) return text;
    return COLORS[color] + text + COLORS.reset;
}

/**
 * Convert any value to a readable string message
 */
export function ToMessage(val: unknown): string {
    if (typeof val === 'string') return val;
    if (val instanceof Error) return val.message;
    try {
        return JSON.stringify(val);
    } catch {
        return String(val);
    }
}

/**
 * Format timestamp in ISO-like format
 */
export function FormatTimestamp(): string {
    const d = new Date();
    const iso = d.toISOString();
    return iso.replace('T', ' ').replace('Z', '');
}
