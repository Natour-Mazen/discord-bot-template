import { ActionContext, GeneratedFile, RegisterAction, ScaffoldAction } from '../actionRegistry.js';
import path from 'path';
import { SRC_DIR } from '../args.js';
import { ToPascalCase, Tpl } from '../utils.js';
import loggerScaffold from '../loggerScaffold.js';

class ComponentAction extends ScaffoldAction {
    readonly name = 'component';
    readonly description = 'Generate an interactive component (button | modal | select).';
    readonly usage = 'component <type> <name> [--select-type string|user|role|channel|mentionable]';

    readonly select_mapping: Record<string, { guard: string; ts_type: string }> = {
        string: {
            guard: 'interaction.isStringSelectMenu()',
            ts_type: 'StringSelectMenuInteraction',
        },
        user: {
            guard: 'interaction.isUserSelectMenu()',
            ts_type: 'UserSelectMenuInteraction',
        },
        role: {
            guard: 'interaction.isRoleSelectMenu()',
            ts_type: 'RoleSelectMenuInteraction',
        },
        channel: {
            guard: 'interaction.isChannelSelectMenu()',
            ts_type: 'ChannelSelectMenuInteraction',
        },
        mentionable: {
            guard: 'interaction.isMentionableSelectMenu()',
            ts_type: 'MentionableSelectMenuInteraction',
        },
    };

    Examples(): string[] {
        return [
            'pnpm scaffold component button feedback',
            'pnpm scaffold component select topic --select-type string',
            'pnpm scaffold component modal feedback_form',
        ];
    }

    Validate(ctx: ActionContext): void {
        if (!ctx.positional[0]) {
            throw new Error('Missing type (button|modal|select)');
        }
        if (!ctx.positional[1]) {
            throw new Error('Missing component name');
        }
    }

    private ButtonTemplate(name: string, pascal: string): string {
        return Tpl(`
      import type { Interaction, ButtonInteraction } from 'discord.js';
      import { MessageFlags } from 'discord.js';
      import { BaseComponent } from '../BaseComponent.js';
      import type { BotClient } from '../../core/BotClient.js';

      export default class ${pascal}Button extends BaseComponent<ButtonInteraction> {
        constructor(client: BotClient) {
          super(client, '${name}');
        }

        Accepts(interaction: Interaction): interaction is ButtonInteraction {
          return interaction.isButton() && this.Matches(interaction.customId);
        }

        async Execute(interaction: ButtonInteraction): Promise<void> {
          await interaction.reply({
            content: 'Button ${name} clicked',
            flags: MessageFlags.Ephemeral
          });
        }
      }
    `);
    }

    private ModalTemplate(name: string, pascal: string): string {
        return Tpl(`
      import type { Interaction, ModalSubmitInteraction } from 'discord.js';
      import { MessageFlags } from 'discord.js';
      import { BaseComponent } from '../BaseComponent.js';
      import type { BotClient } from '../../core/BotClient.js';

      export default class ${pascal}Modal extends BaseComponent<ModalSubmitInteraction> {
        constructor(client: BotClient) {
          super(client, '${name}');
        }

        Accepts(interaction: Interaction): interaction is ModalSubmitInteraction {
          return interaction.isModalSubmit() && this.Matches(interaction.customId);
        }

        async Execute(interaction: ModalSubmitInteraction): Promise<void> {
          await interaction.reply({
            content: 'Modal ${name} received',
            flags: MessageFlags.Ephemeral
          });
        }
      }
    `);
    }

    private SelectTemplate(name: string, pascal: string, guard: string, ts_type: string): string {
        return Tpl(`
      import type { Interaction, ${ts_type} } from 'discord.js';
      import { MessageFlags } from 'discord.js';
      import { BaseComponent } from '../BaseComponent.js';
      import type { BotClient } from '../../core/BotClient.js';

      export default class ${pascal}Select extends BaseComponent<${ts_type}> {
        constructor(client: BotClient) {
          super(client, '${name}');
        }

        Accepts(interaction: Interaction): interaction is ${ts_type} {
          return ${guard} && this.Matches(interaction.customId);
        }

        async Execute(interaction: ${ts_type}): Promise<void> {
          await interaction.reply({
            content: 'Select ${name} chosen',
            flags: MessageFlags.Ephemeral
          });
        }
      }
    `);
    }

    GenerateFiles(ctx: ActionContext): GeneratedFile[] {
        const [type, name] = ctx.positional;
        const select_type = String(ctx.flags['select-type'] || 'string');
        const pascal = ToPascalCase(name);

        if (type === 'button') {
            return [
                {
                    file: path.join(SRC_DIR, 'components', 'buttons', `${pascal}ButtonComponent.ts`),
                    content: this.ButtonTemplate(name, pascal),
                },
            ];
        }

        if (type === 'modal') {
            return [
                {
                    file: path.join(SRC_DIR, 'components', 'modals', `${pascal}ModalComponent.ts`),
                    content: this.ModalTemplate(name, pascal),
                },
            ];
        }

        if (type === 'select') {
            const info = this.select_mapping[select_type];
            if (!info) {
                loggerScaffold.error('Invalid select type.');
                throw new Error('Invalid select type');
            }
            return [
                {
                    file: path.join(SRC_DIR, 'components', 'selects', `${pascal}SelectComponent.ts`),
                    content: this.SelectTemplate(name, pascal, info.guard, info.ts_type),
                },
            ];
        }

        loggerScaffold.error('Unknown component type (button|modal|select)');
        throw new Error('Unknown component type');
    }
}

RegisterAction(new ComponentAction());
