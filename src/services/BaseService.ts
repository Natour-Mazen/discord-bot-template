import { BotClient } from '../core/BotClient.js';
import { Logger } from '../lib/logger/index.js';

/**
 * Base class for application services.
 * A Service encapsulates a long-lived feature (watchers, schedulers, caches...).
 *
 * Lifecycle hooks (all optional):
 *  - OnLoad(): called right after instantiation (before other services start)
 *  - Start(): called after every loader has finished
 *  - Clean(): manual cleanup hook
 */
export abstract class BaseService {
    public readonly client: BotClient;
    public readonly name: string;
    protected readonly logger: Logger;
    private _started = false;

    protected constructor(client: BotClient, name?: string) {
        this.client = client;
        this.name = name || this.constructor.name;
        this.logger = new Logger(this.name);
    }

    /**
     * Hook executed immediately after the service is constructed by the loader.
     */
    public async OnLoad(): Promise<void> {
        /* optional override */
    }

    /**
     * Called once all modules have been loaded.
     * Override to begin timers, schedule jobs, warm caches, etc.
     */
    public async Start(): Promise<void> {
        this._started = true;
    }

    /**
     * Manually clean the service.
     * Clear timers, close connections, flush buffers, etc.
     */
    public async Clean(): Promise<void> {
        this.logger.debug?.('service cleaned');
    }

    public get started(): boolean {
        return this._started;
    }
}

export default BaseService;
