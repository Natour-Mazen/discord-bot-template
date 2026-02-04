import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import loggerScaffold from './loggerScaffold.js';
import { EnsureDir, WriteIfAbsent } from './utils.js';

export interface ActionContext {
    positional: string[];
    flags: Record<string, string | boolean | string[]>;
    raw: string[];
}

export interface GeneratedFile {
    file: string;
    content: string;
}

export abstract class ScaffoldAction {
    abstract readonly name: string;
    abstract readonly description: string;
    abstract readonly usage: string;

    Examples(): string[] {
        return [];
    }

    Validate(_ctx: ActionContext): void | never { }

    abstract GenerateFiles(ctx: ActionContext): Promise<GeneratedFile[]> | GeneratedFile[];

    async AfterWrite(_ctx: ActionContext, _written: GeneratedFile[]): Promise<void> { }

    async Run(ctx: ActionContext): Promise<void> {
        this.Validate(ctx);
        const files = await this.GenerateFiles(ctx);
        const written: GeneratedFile[] = [];
        for (const gf of files) {
            await EnsureDir(path.dirname(gf.file));
            const ok = await WriteIfAbsent(gf.file, gf.content);
            if (ok) written.push(gf);
        }
        await this.AfterWrite(ctx, written);
    }
}

const registry = new Map<string, ScaffoldAction>();
let loaded = false;

export function RegisterAction(action: ScaffoldAction): void {
    if (registry.has(action.name)) {
        loggerScaffold.warn(`Action already registered: ${action.name} (overwriting)`);
    }
    registry.set(action.name, action);
}

export function GetAction(name: string): ScaffoldAction | undefined {
    return registry.get(name);
}

export function ListActions(): ScaffoldAction[] {
    return Array.from(registry.values()).sort((a, b) => a.name.localeCompare(b.name));
}

export async function LoadAllActions(): Promise<void> {
    if (loaded) return;
    loaded = true;
    const here = path.dirname(fileURLToPath(import.meta.url));
    const actions_dir = path.join(here, 'actions');
    try {
        const entries = await fs.readdir(actions_dir, { withFileTypes: true });
        const targets = entries
            .filter((e) => e.isFile() && /Action\.ts$/.test(e.name))
            .map((e) => path.join(actions_dir, e.name));
        await Promise.all(
            targets.map(async (file) => {
                try {
                    await import(pathToFileURL(file).href);
                } catch (err) {
                    loggerScaffold.error(`Failed to import action ${file}`, err as unknown);
                }
            })
        );
    } catch (err: unknown) {
        if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
            return;
        }
        throw err;
    }
}
