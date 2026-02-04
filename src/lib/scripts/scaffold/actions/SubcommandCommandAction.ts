import { ActionContext, GeneratedFile, RegisterAction, ScaffoldAction } from '../actionRegistry.js';
import path from 'path';
import { SRC_DIR } from '../args.js';
import { ToPascalCase, Tpl } from '../utils.js';

class SubcommandCommandAction extends ScaffoldAction {
    readonly name = 'subcommand-command';
    readonly description = 'Create a command with subcommands.';
    readonly usage =
        'subcommand-command <name> -subcommand <sub1> -subcommand <sub2> ... [--dir folder] [--description "..."]';

    Examples(): string[] {
        return [
            'pnpm scaffold subcommand-command calendar -subcommand init -subcommand create -subcommand list --dir useful --description "Calendar management"',
            'pnpm scaffold subcommand-command user -subcommand ban -subcommand kick --dir moderation --description "User moderation"',
        ];
    }

    Validate(ctx: ActionContext): void {
        if (!ctx.positional[0]) {
            throw new Error('Missing command name');
        }

        const subcommands = this.ExtractSubcommands(ctx);
        if (subcommands.length === 0) {
            throw new Error('At least one -subcommand flag is required');
        }
    }

    private ExtractSubcommands(ctx: ActionContext): string[] {
        const subcommand_flag = ctx.flags.subcommand;

        if (!subcommand_flag) return [];

        if (Array.isArray(subcommand_flag)) {
            return subcommand_flag.map((s) => String(s).trim()).filter(Boolean);
        } else {
            return [String(subcommand_flag).trim()].filter(Boolean);
        }
    }

    private BuildSubcommandClassName(base: string, sub: string): string {
        return `${ToPascalCase(base)}${ToPascalCase(sub)}Subcommand`;
    }

    private TemplateCommand(base_name: string, description: string, sub_names: string[]): string {
        const command_class = ToPascalCase(base_name) + 'Command';

        const builder_subs = sub_names
            .map(
                (sc) => `      .addSubcommand(sc => sc
        .setName('${sc}')
        .setDescription('Subcommand ${sc}')
      )`
            )
            .join('\n');

        const import_lines = sub_names
            .map(
                (sc) =>
                    `import { ${this.BuildSubcommandClassName(base_name, sc)} } from './subcommands/${this.BuildSubcommandClassName(base_name, sc)}.js';`
            )
            .join('\n');

        const register_lines = sub_names
            .map(
                (sc) =>
                    `    this.subcommands.set('${sc}', new ${this.BuildSubcommandClassName(base_name, sc)}(this.client));`
            )
            .join('\n');

        return Tpl(`
        import { SlashCommandBuilder, ChatInputCommandInteraction, MessageFlags } from 'discord.js';
        import { BaseCommand } from '../../BaseCommand.js';
        import { BotClient } from '../../../core/BotClient.js';
        import { ISubcommandCommand, ISubcommandHandler } from '../../../lib/interfaces/ISubcommandCommand.js';
        ${import_lines}

        export default class ${command_class} extends BaseCommand implements ISubcommandCommand {
          private subcommands = new Map<string, ISubcommandHandler>()

          constructor(client: BotClient) {
            super(
              client,
              new SlashCommandBuilder()
                .setName('${base_name}')
                .setDescription('${description.replace(/'/g, "\\'")}')
        ${builder_subs}
            )
            this.InitializeSubcommands();
          }

          InitializeSubcommands(): void {
        ${register_lines}
          }

          async Execute(interaction: ChatInputCommandInteraction): Promise<void> {
            const sub_name = interaction.options.getSubcommand();
            const handler = this.subcommands.get(sub_name);

            if (!handler) {
              await interaction.reply({
                content: 'Unknown subcommand.',
                flags: MessageFlags.Ephemeral
              });
              return;
            }

            try {
              await handler.ExecuteSubcommand(interaction);
            } catch (err) {
              this.logger.error('Subcommand error', err as unknown)
              const msg = { content: 'Error.', flags: MessageFlags.Ephemeral } as const;

              if (interaction.deferred || interaction.replied) {
                await interaction.followUp(msg);
              } else {
                await interaction.reply(msg);
              }
            }
          }

          GetSubcommand(name: string): ISubcommandHandler | undefined {
            return this.subcommands.get(name);
          }

          GetSubcommands(): Map<string, ISubcommandHandler> {
            return new Map(this.subcommands);
          }
        }
    `);
    }

    private TemplateHandler(base: string, sub: string): string {
        const class_name = this.BuildSubcommandClassName(base, sub);

        return Tpl(`
        import { ChatInputCommandInteraction, MessageFlags } from 'discord.js';
        import { BotClient } from '../../../../core/BotClient.js';
        import { ISubcommandHandler } from '../../../../lib/interfaces/ISubcommandCommand.js';
        import { Logger } from '../../../../lib/logger/index.js';

        export class ${class_name} implements ISubcommandHandler {
          private client: BotClient;
          private logger: Logger;

          constructor(client: BotClient) {
            this.client = client;
            this.logger = new Logger(this.constructor.name);
          }

          async ExecuteSubcommand(interaction: ChatInputCommandInteraction): Promise<void> {
            await interaction.reply({
              content: 'Subcommand ${sub} executed.',
              flags: MessageFlags.Ephemeral
            });
          }
        }
    `);
    }

    GenerateFiles(ctx: ActionContext): GeneratedFile[] {
        const name = ctx.positional[0];
        const sub_names = this.ExtractSubcommands(ctx);

        // Remove duplicates while preserving order
        const unique: string[] = [];
        for (const s of sub_names) {
            if (!unique.includes(s)) {
                unique.push(s);
            }
        }

        if (unique.length === 0) {
            throw new Error('No valid subcommands provided');
        }

        const dir = String(ctx.flags.dir || 'custom');
        const description = String(ctx.flags.description || 'Description');
        const base_dir = path.join(SRC_DIR, 'commands', dir, name);
        const subs_dir = path.join(base_dir, 'subcommands');

        const files: GeneratedFile[] = [
            {
                file: path.join(base_dir, ToPascalCase(name) + 'Command.ts'),
                content: this.TemplateCommand(name, description, unique),
            },
        ];

        for (const sc of unique) {
            files.push({
                file: path.join(subs_dir, `${this.BuildSubcommandClassName(name, sc)}.ts`),
                content: this.TemplateHandler(name, sc),
            });
        }

        return files;
    }
}

RegisterAction(new SubcommandCommandAction());
