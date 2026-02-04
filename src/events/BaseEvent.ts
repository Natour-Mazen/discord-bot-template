import { ClientEvents } from 'discord.js';
import { BotClient } from '../core/BotClient.js';
import { Logger } from '../lib/logger/index.js';

export abstract class BaseEvent {
    public name: keyof ClientEvents;
    public client: BotClient;
    protected logger: Logger;

    protected constructor(client: BotClient, name: keyof ClientEvents) {
        this.client = client;
        this.name = name;
        this.logger = new Logger(this.constructor.name);
    }

    public abstract Execute(...args: unknown[]): Promise<void>;
}
