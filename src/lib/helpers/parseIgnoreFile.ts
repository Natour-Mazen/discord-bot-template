import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

/**
 * Reads and parses an ignore file (like .gitignore) from the given directory.
 * Returns an object with sets for files and directories to ignore.
 */
export function ParseIgnoreFile(
    dir: string,
    ignore_file_name: string
): { ignoreFiles: Set<string>; ignoreDirs: Set<string> } {
    const ignore_path = join(dir, ignore_file_name);
    const ignore_files = new Set<string>();
    const ignore_dirs = new Set<string>();

    if (!existsSync(ignore_path)) return { ignoreFiles: ignore_files, ignoreDirs: ignore_dirs };

    const lines = readFileSync(ignore_path, 'utf-8').split(/\r?\n/);
    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        if (trimmed.endsWith('/')) {
            ignore_dirs.add(trimmed.replace(/\/$/, ''));
        } else {
            ignore_files.add(trimmed);
        }
    }
    return { ignoreFiles: ignore_files, ignoreDirs: ignore_dirs };
}
