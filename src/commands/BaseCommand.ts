import {
    ChatInputCommandInteraction,
    SlashCommandBuilder,
    SlashCommandOptionsOnlyBuilder,
    SlashCommandSubcommandsOnlyBuilder,
} from 'discord.js';
import { BotClient } from '../core/BotClient.js';
import { Logger } from '../lib/logger/index.js';

export abstract class BaseCommand {
    public data:
        | SlashCommandBuilder
        | SlashCommandSubcommandsOnlyBuilder
        | SlashCommandOptionsOnlyBuilder;
    public client: BotClient;
    protected logger: Logger;

    protected constructor(
        client: BotClient,
        data: SlashCommandBuilder | SlashCommandSubcommandsOnlyBuilder | SlashCommandOptionsOnlyBuilder
    ) {
        this.client = client;
        this.data = data;
        this.logger = new Logger(this.constructor.name);
    }

    public abstract Execute(interaction: ChatInputCommandInteraction): Promise<void>;
}
