import { ActionContext, GeneratedFile, RegisterAction, ScaffoldAction } from '../actionRegistry.js';
import path from 'path';
import { SRC_DIR } from '../args.js';
import { ToPascalCase, Tpl } from '../utils.js';
import { Events } from 'discord.js';
import loggerScaffold from '../loggerScaffold.js';

class EventAction extends ScaffoldAction {
    readonly name = 'event';
    readonly description = 'Create a Discord client event listener.';
    readonly usage = 'event <eventName> [--dir folder]';

    Examples(): string[] {
        return ['pnpm scaffold event messageCreate --dir useful', 'pnpm scaffold event guildMemberAdd'];
    }

    Validate(ctx: ActionContext): void {
        if (!ctx.positional[0]) {
            throw new Error('Missing event name');
        }
    }

    private Template(event_name: string): string {
        const pascal_base = ToPascalCase(event_name);
        return Tpl(`
      import { BaseEvent } from '../BaseEvent.js';
      import { BotClient } from '../../core/BotClient.js';

      export default class ${pascal_base}Event extends BaseEvent {
        constructor(client: BotClient) {
          super(client, '${event_name}');
        }

        async Execute(...args: unknown[]): Promise<void> {
          this.logger.log('Event ${event_name} triggered.');
        }
      }
    `);
    }

    private Levenshtein(a: string, b: string): number {
        if (a === b) return 0;
        if (!a.length) return b.length;
        if (!b.length) return a.length;

        const dp = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1));

        for (let i = 0; i <= a.length; i++) dp[i][0] = i;
        for (let j = 0; j <= b.length; j++) dp[0][j] = j;

        for (let i = 1; i <= a.length; i++) {
            for (let j = 1; j <= b.length; j++) {
                const cost = a[i - 1] === b[j - 1] ? 0 : 1;
                dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
            }
        }

        return dp[a.length][b.length];
    }

    GenerateFiles(ctx: ActionContext): GeneratedFile[] {
        const [event_name_raw] = ctx.positional;
        const dir = String(ctx.flags.dir || 'custom');
        const valid_events = new Set<string>(Object.values(Events));

        const normalized = event_name_raw.length
            ? event_name_raw[0].toLowerCase() + event_name_raw.slice(1)
            : event_name_raw;

        if (!valid_events.has(normalized)) {
            const distances = Array.from(valid_events)
                .map((v) => ({ v, d: this.Levenshtein(normalized, v) }))
                .sort((a, b) => a.d - b.d);

            const best = distances[0];

            if (best && best.d <= Math.max(2, Math.floor(best.v.length * 0.3))) {
                loggerScaffold.error(`Invalid event name: "${event_name_raw}". Did you mean "${best.v}"?`);
            } else {
                loggerScaffold.error(
                    `Invalid event name: "${event_name_raw}". Must match a discord.js client Events value.`
                );
            }

            loggerScaffold.info(
                'Valid examples: messageCreate, interactionCreate, ready, guildMemberAdd, voiceStateUpdate ...'
            );
            throw new Error('Invalid Discord.js client event name');
        }

        return [
            {
                file: path.join(SRC_DIR, 'events', dir, ToPascalCase(normalized) + 'Event.ts'),
                content: this.Template(normalized),
            },
        ];
    }
}

RegisterAction(new EventAction());
