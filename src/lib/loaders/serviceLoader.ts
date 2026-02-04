import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { BotClient } from '../../core/BotClient.js';
import type { BaseService } from '../../services/BaseService.js';
import { LoadDefaultClassInstances } from './loaderManager.js';
import { Logger } from '../logger/index.js';
import { ParseIgnoreFile } from '../helpers/parseIgnoreFile.js';

export default async (client: BotClient): Promise<void> => {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);
    const services_path = join(__dirname, '..', '..', 'services');

    // Read ignore rules from .serviceignore
    const { ignoreFiles, ignoreDirs } = ParseIgnoreFile(services_path, '.serviceignore');

    const loaded = await LoadDefaultClassInstances<BaseService>(services_path, client, {
        ignoreFileNames: ignoreFiles,
        ignoreDirs: ignoreDirs,
        logPrefix: 'services-loader',
    });

    for (const { instance: service, file } of loaded) {
        try {
            if (!service.name) {
                Logger.warn(`Service from ${file} has no name; skipping.`, 'services-loader');
                continue;
            }
            if (typeof service.OnLoad === 'function') {
                await service.OnLoad();
            }
            client.services.set(service.name, service);
        } catch (e) {
            Logger.error(`Failed onLoad for service from ${file}`, e as unknown, 'services-loader');
        }
    }

    Logger.info(`Loaded ${loaded.length} service(s).`, 'services-loader');
};
