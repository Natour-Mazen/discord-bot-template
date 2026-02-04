import { readdirSync } from 'fs';
import { extname, join } from 'path';

/**
 * Options for discovering files.
 */
export interface DiscoverOptions {
    exts?: string[]; // extensions to include, default ['.js', '.ts']
    ignoreFileNames?: Set<string>; // exact file names to ignore
    ignoreDirs?: Set<string>; // directory names to ignore (e.g., node_modules)
}

/**
 * Recursively find files under a directory.
 */
export function FindFilesRecursive(root_dir: string, options: DiscoverOptions = {}): string[] {
    const exts = options.exts ?? ['.js', '.ts'];
    const ignore_file_names = options.ignoreFileNames ?? new Set<string>();
    const ignore_dirs = options.ignoreDirs ?? new Set<string>(['node_modules', '.git']);

    const out: string[] = [];

    const walk = (dir: string): void => {
        const entries = readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
            const entry_path = join(dir, entry.name);
            if (entry.isDirectory()) {
                if (!ignore_dirs.has(entry.name)) walk(entry_path);
                continue;
            }
            if (!entry.isFile()) continue;
            if (ignore_file_names.has(entry.name)) continue;
            // Skip declaration files
            if (entry.name.endsWith('.d.ts')) continue;
            if (exts.length > 0 && !exts.includes(extname(entry.name))) continue;
            out.push(entry_path);
        }
    };

    walk(root_dir);
    return out;
}
