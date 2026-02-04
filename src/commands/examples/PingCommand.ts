import { BaseCommand } from '../BaseCommand.js';
import type { BotClient } from '../../core/BotClient.js';
import { ChatInputCommandInteraction, SlashCommandBuilder } from 'discord.js';

export default class PingCommand extends BaseCommand {
    constructor(client: BotClient) {
        super(
            client,
            new SlashCommandBuilder()
                .setName('ping')
                .setDescription('Replies with Pong and latency information')
        );
    }

    public async Execute(interaction: ChatInputCommandInteraction): Promise<void> {
        const latency = Date.now() - interaction.createdTimestamp;
        const api_latency = Math.round(this.client.ws.ping);

        await interaction.reply({
            content: `🏓 Pong!\n**Latency:** ${latency}ms\n**API Latency:** ${api_latency}ms`,
        });

        this.logger.log(`Ping command executed by ${interaction.user.tag}`);
    }
}
