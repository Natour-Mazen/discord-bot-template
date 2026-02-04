import { ActionContext, GeneratedFile, RegisterAction, ScaffoldAction } from '../actionRegistry.js';
import path from 'path';
import { SRC_DIR } from '../args.js';
import { ToPascalCase, Tpl } from '../utils.js';

class CommandAction extends ScaffoldAction {
    readonly name = 'command';
    readonly description = 'Create a simple slash command.';
    readonly usage = 'command <name> [--dir folder] [--description "..."]';

    Examples(): string[] {
        return ['pnpm scaffold command ping --dir useful --description "Ping pong"'];
    }

    Validate(ctx: ActionContext): void {
        if (!ctx.positional[0]) {
            throw new Error('Missing name for command');
        }
    }

    private Template(name: string, description: string, class_name: string): string {
        return Tpl(`
      import { SlashCommandBuilder, ChatInputCommandInteraction } from 'discord.js';
      import { BaseCommand } from '../BaseCommand.js';
      import { BotClient } from '../../core/BotClient.js';

      export default class ${class_name} extends BaseCommand {
        constructor(client: BotClient) {
          super(
            client,
            new SlashCommandBuilder()
              .setName('${name}')
              .setDescription('${description.replace(/'/g, "\\'")}'),
          );
        }

        async Execute(interaction: ChatInputCommandInteraction): Promise<void> {
          await interaction.reply({ content: 'Command ${name} executed.' });
        }
      }
    `);
    }

    GenerateFiles(ctx: ActionContext): GeneratedFile[] {
        const [name] = ctx.positional;
        const dir = String(ctx.flags.dir || 'custom');
        const description = String(ctx.flags.description || 'Description');
        const class_name = ToPascalCase(name) + 'Command';

        return [
            {
                file: path.join(SRC_DIR, 'commands', dir, ToPascalCase(name) + 'Command.ts'),
                content: this.Template(name, description, class_name),
            },
        ];
    }
}

RegisterAction(new CommandAction());
