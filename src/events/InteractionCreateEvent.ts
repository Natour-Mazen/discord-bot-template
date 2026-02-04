import { BaseEvent } from './BaseEvent.js';
import { BotClient } from '../core/BotClient.js';
import type { Interaction } from 'discord.js';
import { MessageFlags } from 'discord.js';
import type { BaseComponent } from '../components/BaseComponent.js';

export default class InteractionCreateEvent extends BaseEvent {
    constructor(client: BotClient) {
        super(client, 'interactionCreate');
    }

    public async Execute(interaction: Interaction): Promise<void> {
        // Slash commands
        if (interaction.isChatInputCommand()) {
            const command = this.client.commands.get(interaction.commandName);
            if (!command) return;
            try {
                await command.Execute(interaction);
            } catch (error) {
                this.logger.error('Slash command execution error', error as unknown);
                try {
                    await interaction.reply({
                        content: 'There was an error while executing this command!',
                        flags: MessageFlags.Ephemeral,
                    });
                } catch {
                    /* already replied */
                }
            }
            return;
        }

        // Components and modals
        if (interaction.isMessageComponent() || interaction.isModalSubmit?.()) {
            const key = interaction.customId?.split(':')[0] || interaction.customId || '';
            const handler = this.client.components.get(key) as BaseComponent | undefined;

            if (!handler) {
                this.logger.warn(`No handler found for component customId: "${key}"`);
                return;
            }

            if (!handler.Accepts(interaction)) return;

            try {
                await handler.Execute(interaction);
            } catch (error) {
                this.logger.error('Component or modal execution error', error as unknown);
                const replied = (interaction as { replied?: boolean; deferred?: boolean }).replied ||
                    (interaction as { replied?: boolean; deferred?: boolean }).deferred;
                if (!replied) {
                    await (interaction as { reply?: (opts: unknown) => Promise<unknown> })
                        .reply?.({
                            content: 'There was an error while executing this component!',
                            flags: MessageFlags.Ephemeral,
                        })
                        .catch(() => { });
                }
            }
        }
    }
}
