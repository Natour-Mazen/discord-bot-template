import { BaseEvent } from './BaseEvent.js';
import { BotClient } from '../core/BotClient.js';
import { Routes } from 'discord-api-types/v10';

export default class ClientReadyEvent extends BaseEvent {
    private did_register: boolean | undefined;

    constructor(client: BotClient) {
        super(client, 'clientReady');
    }

    public async Execute(): Promise<void> {
        this.logger.log(`Logged in as ${this.client.user?.tag}`);
        await this.RegisterGuildCommands();
    }

    private async RegisterGuildCommands(): Promise<void> {
        if (this.did_register) return;
        this.did_register = true;

        const commands: unknown[] = [];
        for (const command of this.client.commands.values()) {
            if (command?.data?.toJSON) {
                commands.push(command.data.toJSON());
            }
        }

        try {
            // Determine application ID from client first, fallback to env
            const app_id =
                this.client.application?.id || this.client.user?.id || process.env.DISCORD_BOT_CLIENT_ID;
            if (!app_id) {
                this.logger.error(
                    'Missing application/client ID. Ensure the bot is logged in or set DISCORD_BOT_CLIENT_ID.'
                );
                return;
            }

            // Support multiple guild IDs via comma-separated env, or single
            const raw = process.env.DISCORD_BOT_GUILD_IDS || process.env.DISCORD_BOT_GUILD_ID || '';
            const guild_ids = raw
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);

            if (guild_ids.length === 0) {
                this.logger.warn(
                    'No guild IDs provided. Set DISCORD_BOT_GUILD_IDS or DISCORD_BOT_GUILD_ID. Skipping registration.'
                );
                return;
            }

            this.logger.log(
                `Started refreshing application (/) commands for ${guild_ids.length} guild(s).`
            );

            for (const guild_id of guild_ids) {
                try {
                    await this.client.rest.put(Routes.applicationGuildCommands(app_id, guild_id), {
                        body: commands,
                    });

                    const guild_name =
                        this.client.guilds.cache.get(guild_id)?.name ??
                        (await this.client.guilds
                            .fetch(guild_id)
                            .then((g) => g.name)
                            .catch(() => 'Unknown Guild'));
                    this.logger.log(
                        `Successfully reloaded application (/) commands for guild ${guild_name} (${guild_id}).`
                    );
                } catch (err) {
                    this.logger.error(`Failed to register commands for guild ${guild_id}:`, err as unknown);
                }
            }
        } catch (error) {
            this.logger.error('Command registration error', error as unknown);
        }
    }
}
