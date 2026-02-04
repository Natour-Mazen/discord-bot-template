import { promises as fs } from 'fs';
import path from 'path';
import loggerScaffold from './loggerScaffold.js';

export async function EnsureDir(dir: string): Promise<void> {
    await fs.mkdir(dir, { recursive: true });
}

export async function FileExists(p: string): Promise<boolean> {
    try {
        await fs.access(p);
        return true;
    } catch {
        return false;
    }
}

export function Rel(p: string): string {
    return path.relative(process.cwd(), p).replace(/\\/g, '/');
}

export function ToPascalCase(input: string): string {
    return input
        .replace(/[-_ ]+/g, ' ')
        .split(' ')
        .filter(Boolean)
        .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
        .join('');
}

export async function WriteIfAbsent(file: string, content: string): Promise<boolean> {
    if (await FileExists(file)) {
        loggerScaffold.error(`Denied: file already exists: ${Rel(file)}`);
        return false;
    }
    await EnsureDir(path.dirname(file));

    // Attempt to format with Prettier if installed (best-effort)
    try {
        const mod: { format?: (content: string, opts: { parser: string }) => Promise<string> } =
            await import('prettier');
        if (mod && typeof mod.format === 'function') {
            let parser: string | undefined;
            if (/\.tsx?$/.test(file)) parser = 'typescript';
            else if (/\.([cm])?js$/.test(file)) parser = 'babel';
            if (parser) {
                content = await mod.format(content, { parser });
            }
        }
    } catch {
        // ignore if prettier not installed
    }

    await fs.writeFile(file, content, 'utf8');
    loggerScaffold.success(`✔ Created: ${Rel(file)}`);
    return true;
}

export function Tpl(str: string): string {
    return str.replace(/^[\n\r]+/, '').trimEnd() + '\n';
}
