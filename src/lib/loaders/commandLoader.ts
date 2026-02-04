import { dirname, join } from 'path';
import { BotClient } from '../../core/BotClient.js';
import type { BaseCommand } from '../../commands/BaseCommand.js';
import { fileURLToPath } from 'url';
import { LoadDefaultClassInstances } from './loaderManager.js';
import { Logger } from '../logger/index.js';
import { ParseIgnoreFile } from '../helpers/parseIgnoreFile.js';

export default async (client: BotClient): Promise<void> => {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);
    const command_path = join(__dirname, '..', '..', 'commands');

    // Read ignore rules from .commandignore
    const { ignoreFiles, ignoreDirs } = ParseIgnoreFile(command_path, '.commandignore');

    const loaded = await LoadDefaultClassInstances<BaseCommand>(command_path, client, {
        ignoreFileNames: ignoreFiles,
        ignoreDirs: ignoreDirs,
        logPrefix: 'commands-loader',
    });

    // Register commands
    for (const { file, instance: command } of loaded) {
        const name = command?.data?.name;
        if (!name || typeof name !== 'string') {
            Logger.warn(`${file} does not expose data.name; skipping.`, 'commands-loader');
            continue;
        }
        client.commands.set(name, command);
    }

    Logger.info(`Loaded ${client.commands.size} command(s)`, 'commands-loader');
};
