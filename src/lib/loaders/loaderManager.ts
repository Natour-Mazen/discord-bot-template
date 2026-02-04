import { pathToFileURL } from 'url';
import { FindFilesRecursive } from '../fileDiscovery.js';
import { Logger } from '../logger/index.js';

/**
 * Options for loading class instances.
 */
export interface LoadInstancesOptions {
    ignoreDirs?: Set<string>;
    ignoreFileNames?: Set<string>;
    logPrefix?: string;
}

/**
 * Load and instantiate default-exported classes from a directory tree.
 * Each class is instantiated with the provided `client`.
 */
export async function LoadDefaultClassInstances<T>(
    root_dir: string,
    client: unknown,
    options: LoadInstancesOptions = {}
): Promise<Array<{ file: string; instance: T }>> {
    const { ignoreDirs, ignoreFileNames, logPrefix = 'loader' } = options;
    const files = FindFilesRecursive(root_dir, { ignoreDirs, ignoreFileNames });
    const out: Array<{ file: string; instance: T }> = [];

    for (const abs_file of files) {
        try {
            const mod = await import(pathToFileURL(abs_file).href);
            const Klass = (mod as { default?: new (client: unknown) => T })?.default;
            if (typeof Klass !== 'function') {
                Logger.warn(`${abs_file} has no default class export; skipping.`, logPrefix);
                continue;
            }
            const instance: T = new Klass(client);
            out.push({ file: abs_file, instance });
        } catch (err) {
            Logger.error(`Failed to load ${abs_file}:`, err, logPrefix);
        }
    }

    return out;
}
