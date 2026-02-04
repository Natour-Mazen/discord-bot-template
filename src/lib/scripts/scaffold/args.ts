import { fileURLToPath } from 'url';
import path from 'path';
import { loggerScaffold } from './loggerScaffold.js';

export interface ParsedArgs {
    positional: string[];
    flags: Record<string, string | boolean | string[]>;
}

export function ParseArgs(argv: string[]): ParsedArgs {
    const positional: string[] = [];
    const flags: Record<string, string | boolean | string[]> = {};

    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];

        if (a.startsWith('--')) {
            const [k, v] = a.slice(2).split('=');
            if (v === undefined) {
                const next = argv[i + 1];
                if (next && !next.startsWith('-')) {
                    if (flags[k]) {
                        if (Array.isArray(flags[k])) {
                            (flags[k] as string[]).push(next);
                        } else {
                            flags[k] = [flags[k] as string, next];
                        }
                    } else {
                        flags[k] = next;
                    }
                    i++;
                } else {
                    flags[k] = true;
                }
            } else {
                flags[k] = v;
            }
        } else if (a.startsWith('-')) {
            const key = a.slice(1);
            const next = argv[i + 1];

            if (next && !next.startsWith('-')) {
                if (flags[key]) {
                    if (Array.isArray(flags[key])) {
                        (flags[key] as string[]).push(next);
                    } else {
                        flags[key] = [flags[key] as string, next];
                    }
                } else {
                    flags[key] = next;
                }
                i++;
            } else {
                flags[key] = true;
            }
        } else {
            positional.push(a);
        }
    }

    return { positional, flags };
}

export function RequireValue(name: string, value: unknown): void {
    if (!value) throw new Error(`Paramètre requis manquant: ${name}`);
}

export const ROOT_DIR: string = path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    '..',
    '..',
    '..',
    '..'
);
export const SRC_DIR: string = path.join(ROOT_DIR, 'src');

export function DebugArgs(parsed: ParsedArgs): void {
    loggerScaffold.debug('Args', parsed);
}
