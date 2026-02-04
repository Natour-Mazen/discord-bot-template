import { dirname, join } from 'path';
import { BotClient } from '../../core/BotClient.js';
import type { BaseComponent } from '../../components/BaseComponent.js';
import { fileURLToPath } from 'url';
import { LoadDefaultClassInstances } from './loaderManager.js';
import { Logger } from '../logger/index.js';
import { ParseIgnoreFile } from '../helpers/parseIgnoreFile.js';

export default async (client: BotClient): Promise<void> => {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);
    const component_path = join(__dirname, '..', '..', 'components');

    // Read ignore rules from .componentignore
    const { ignoreFiles, ignoreDirs } = ParseIgnoreFile(component_path, '.componentignore');

    const loaded = await LoadDefaultClassInstances<BaseComponent>(component_path, client, {
        ignoreFileNames: ignoreFiles,
        ignoreDirs: ignoreDirs,
        logPrefix: 'components-loader',
    });

    for (const { instance } of loaded) {
        client.components.set(instance.custom_id, instance);
    }

    Logger.info(`Loaded ${client.components.size} component(s)`, 'components-loader');
};
