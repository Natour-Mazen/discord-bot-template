import { dirname, join } from 'path';
import { BotClient } from '../../core/BotClient.js';
import type { BaseEvent } from '../../events/BaseEvent.js';
import { fileURLToPath } from 'url';
import { LoadDefaultClassInstances } from './loaderManager.js';
import { Logger } from '../logger/index.js';
import { ParseIgnoreFile } from '../helpers/parseIgnoreFile.js';

export default async (client: BotClient): Promise<void> => {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);
    const event_path = join(__dirname, '..', '..', 'events');

    // Read ignore rules from .eventignore
    const { ignoreFiles, ignoreDirs } = ParseIgnoreFile(event_path, '.eventignore');

    const loaded = await LoadDefaultClassInstances<BaseEvent>(event_path, client, {
        ignoreFileNames: ignoreFiles,
        ignoreDirs: ignoreDirs,
        logPrefix: 'events-loader',
    });

    for (const { instance: event } of loaded) {
        client.events.set(event.name, event);
    }

    Logger.info(`Loaded ${loaded.length} event(s).`, 'events-loader');
};
