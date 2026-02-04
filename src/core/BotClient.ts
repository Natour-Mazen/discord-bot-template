import { Client, Collection, GatewayIntentBits, Partials } from 'discord.js';
import 'dotenv/config';
import { fileURLToPath, pathToFileURL } from 'url';
import { dirname, join } from 'path';
import type { BaseCommand } from '../commands/BaseCommand.js';
import type { BaseEvent } from '../events/BaseEvent.js';
import type { BaseComponent } from '../components/BaseComponent.js';
import type { BaseService } from '../services/BaseService.js';
import { FindFilesRecursive } from '../lib/fileDiscovery.js';
import { Logger } from '../lib/logger/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export class BotClient extends Client {
    public commands: Collection<string, BaseCommand> = new Collection();
    public events: Collection<string, BaseEvent> = new Collection();
    public components: Collection<string, BaseComponent> = new Collection();
    public services: Collection<string, BaseService> = new Collection();
    private readonly logger: Logger;

    constructor() {
        const intents = [
            GatewayIntentBits.Guilds,
            GatewayIntentBits.GuildMembers,
            GatewayIntentBits.GuildMessages,
            GatewayIntentBits.GuildVoiceStates,
            GatewayIntentBits.GuildMessageReactions,
        ];
        const enable_msg_content = (process.env.MESSAGE_CONTENT_INTENT || '').toLowerCase() === 'true';
        if (enable_msg_content) {
            intents.push(GatewayIntentBits.MessageContent);
        }

        super({
            intents,
            partials: [Partials.Message, Partials.Reaction, Partials.Channel, Partials.User],
        });
        this.logger = new Logger(this.constructor.name);
    }

    public async Start(): Promise<void> {
        await this.LoadModules();
        this.login(process.env.DISCORD_BOT_TOKEN_ACCESS).then(async () => {
            // Iterate through events and bind them
            for (const event of this.events.values()) {
                this.on(event.name, (...args) => event.Execute(...args));
            }
            // Start services (after all modules loaded so they can depend on commands/events/components)
            for (const service of this.services.values()) {
                try {
                    await service.Start();
                } catch (e) {
                    this.logger.error(`Service start failed: ${service.name}`, e as unknown);
                }
            }
        });
    }

    private async LoadModules(): Promise<void> {
        const loaders_path = join(__dirname, '..', 'lib/loaders');
        const loaders_files = FindFilesRecursive(loaders_path, {
            // We load all files except loaderManager itself
            ignoreFileNames: new Set(['loaderManager.js', 'loaderManager.ts']),
        });

        for (const abs_file of loaders_files) {
            try {
                const mod = await import(pathToFileURL(abs_file).href);
                const loader = (mod as { default?: (client: BotClient) => Promise<void> })?.default;
                if (typeof loader !== 'function') {
                    this.logger.warn(`Loader file has no default export: ${abs_file}`);
                    continue;
                }
                await loader(this);
                this.logger.log(`Loaded module: ${abs_file}`);
            } catch (err) {
                this.logger.error(`Failed to load module ${abs_file}:`, err as unknown);
            }
        }
    }
}
