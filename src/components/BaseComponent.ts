import type {
    ButtonInteraction,
    ChannelSelectMenuInteraction,
    Interaction,
    MentionableSelectMenuInteraction,
    ModalSubmitInteraction,
    RoleSelectMenuInteraction,
    StringSelectMenuInteraction,
    UserSelectMenuInteraction,
} from 'discord.js';
import type { BotClient } from '../core/BotClient.js';
import { Logger } from '../lib/logger/index.js';

export type AnyComponentInteraction =
    | ButtonInteraction
    | StringSelectMenuInteraction
    | UserSelectMenuInteraction
    | RoleSelectMenuInteraction
    | ChannelSelectMenuInteraction
    | MentionableSelectMenuInteraction
    | ModalSubmitInteraction;

export abstract class BaseComponent<I extends AnyComponentInteraction = AnyComponentInteraction> {
    public readonly custom_id: string;
    protected readonly client: BotClient;
    protected readonly logger: Logger;

    protected constructor(client: BotClient, custom_id: string) {
        this.client = client;
        this.custom_id = custom_id;
        this.logger = new Logger(this.constructor.name);
    }

    /**
     * Default prefix matcher for component customId patterns like `${prefix}:param`
     */
    public Matches(actual_custom_id: string): boolean {
        return actual_custom_id.split(':')[0] === this.custom_id;
    }

    /**
     * Subclasses must narrow the interaction type and confirm they accept it
     */
    public abstract Accepts(interaction: Interaction): interaction is I;

    public abstract Execute(interaction: I): Promise<void>;
}
